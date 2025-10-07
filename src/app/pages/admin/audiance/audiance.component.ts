import { CommonModule } from '@angular/common';
import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbCarouselModule, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AudianceService } from '../../../services/audiance.service';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { IAudiance } from '../../../core/models/audiance';
import { ToastrService } from 'ngx-toastr';
import { IUser } from '../../../core/models/user';
import { AuthService } from '../../../core/service/auth.service'; 
import { CerclesService } from '../../../services/cercles.service';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { environment } from '../../../../environments/environment';
import { AffaireService } from '../../../services/affaire.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-audiance',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, PdfViewerModule, NgbCarouselModule, TranslateModule],
  templateUrl: './audiance.component.html',
  styleUrl: './audiance.component.scss'
})
export class audienceComponent implements OnInit {
  affaireId!: any;
  folderId : any
  audiances!: IAudiance[];
  audianceForm!: FormGroup;
  tribunals !: any[];
  cities !: any[];
  
  // Pagination properties
  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalItems: number = 0;
  totalPages: number = 0;
  typeaudiance = [
    { label: 'HEARINGS.FIRST_HEARING', translate: true },
    { label: 'HEARINGS.PREPARATORY_HEARING', translate: true },
    { label: 'HEARINGS.PLEADING', translate: true },
    { label: 'HEARINGS.JUDGMENT', translate: true }
  ];
  @ViewChild('fileModal') fileModal!: TemplateRef<any>;

  delegations !: any[]
  constructor(
    private modalService: NgbModal,
    private _audianceService: AudianceService,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private toastr: ToastrService,
    private _authService: AuthService,
    private affaireService :AffaireService ,
    private addressService: CerclesService, 
    private router : Router
  ) { }


  currentUser!: IUser | null;
  ngOnInit(): void {
    // Initialize pagination variables
    this.audiances = [];
    this.totalItems = 0;
    this.totalPages = 0;
    this.currentPage = 1;

    this.audianceForm = this.fb.group({
      date: ['', Validators.required],
      numero: ['', Validators.required],
      description: ['', Validators.required],
      tribunal: ['', Validators.required],
      type: ['', Validators.required],
 
    });
    this.currentUser = this._authService.getCurrentUser()

    this.route.params.subscribe((params: any) => {
      this.affaireId = params?.id
      if (this.affaireId) {
        this.loadaudiance(this.affaireId);
      } else {
        console.error('L\'identifiant de l\'affaire est indéfini ou nul.');
      }
    });
  }
  getAddress() {
    this.addressService.getTribinaux().subscribe({
      next: (value) => {
        this.tribunals = value
      }, error: (err) => {
        console.log(err)
      }
    })


  }

  loadaudiance(affaireId: number) {
    this._audianceService.getAudiencesByAffaireId(affaireId).subscribe({
      next: (data: IAudiance[]) => {
        this.audiances = data || [];
        this.totalItems = this.audiances.length;
        this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
      },
      error: (err) => {
        console.error('Error loading audiences:', err);
        this.audiances = [];
        this.totalItems = 0;
        this.totalPages = 0;
      }
    });
  }

  // Pagination methods
  getPaginatedAudiences(): IAudiance[] {
    if (!this.audiances || this.audiances.length === 0) {
      return [];
    }
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.audiances.slice(startIndex, endIndex);
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  getPagesArray(): number[] {
    return Array(this.totalPages).fill(0).map((x, i) => i + 1);
  }

  goToFirstPage(): void {
    this.currentPage = 1;
  }

  goToLastPage(): void {
    this.currentPage = this.totalPages;
  }

  goToPreviousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  goToNextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  updatePagination(): void {
    this.totalItems = this.audiances ? this.audiances.length : 0;
    this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
    // Reset to first page if current page is beyond total pages
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = 1;
    }
  }

  editedAudience : any
  openModal(content: any, audiance?: any) {
    const modalRef = this.modalService.open(content);

    if (audiance) {
      this.editedAudience = audiance
      this.audianceForm.patchValue({
        date: this.formatDate(audiance.dateAudiance), 
        numero: audiance.numero,
        description: audiance.description,
        tribunal: audiance.tribunal._id,  
        type: audiance.type
      });
    } else {
      this.audianceForm.reset();  
    }
    this.getAddress()


    modalRef.result.then(
      (result) => {
        if (this.audianceForm.valid) {
          if (audiance) {
            this.editaudiance(modalRef);
          } else {
            this.addaudiance(this.audianceForm.value);
          }
        }
      },
      (reason) => {
        console.log(`Dismissed: ${reason}`);
      }
    );
  }
  selectedFiles: File[] = [];
  onFilesSelected(event: any): void {
    const files = event.target.files;
    if (files.length > 0) {
      this.selectedFiles = Array.from(files);
    }
  }
  formatDate(date: any): string {
    const d = new Date(date);
    return d.toISOString().substring(0, 10);  
  }
  // Ajout d'une méthode pour convertir le type traduit en valeur backend
  private mapTypeToBackend(type: string): string {
    switch (type) {
      case 'HEARINGS.FIRST_HEARING':
      case 'Première Audience':
      case 'الجلسة الأولى':
        return 'Première audience';
      case 'HEARINGS.PREPARATORY_HEARING':
      case 'Audience Préparatoire':
      case 'جلسة تحضيرية':
        return 'Audience préparatoire';
      case 'HEARINGS.PLEADING':
      case 'Plaidoirie':
      case 'مرافعة':
        return 'Plaidoirie';
      case 'HEARINGS.JUDGMENT':
      case 'Jugement':
      case 'حكم':
        return 'Jugement';
      default:
        return type;
    }
  }

  addaudiance(audiance: any) {
    console.log(this.affaireId, "ok")
    const formData = new FormData();
    formData.append('dateAudiance', this.audianceForm.value.date);
    formData.append('description', this.audianceForm.value.description);
    formData.append('tribunalId', this.audianceForm.value.tribunal);
    formData.append('numero', this.audianceForm.value.numero);
    // Correction ici : on mappe le type vers la valeur backend attendue
    formData.append('type', this.mapTypeToBackend(this.audianceForm.value.type));

    if (this.selectedFiles && this.selectedFiles.length > 0) {
      this.selectedFiles.forEach(file => {
        formData.append('files', file);
      });
    }
 
    this._audianceService.addAudience(formData, this.currentUser?._id, this.affaireId).subscribe({
      next: (value: IAudiance) => {
        this.audiances.push(value);
        this.updatePagination(); // Update pagination after adding
        this.toastr.success('Audience ajoutée avec succès');
        // Réinitialiser le formulaire et fermer le modal
        this.audianceForm.reset();
        this.selectedFiles = [];
        // Fermer tous les modals ouverts
        this.modalService.dismissAll();
      },
      error: (err) => {
        console.error('Erreur lors de l\'ajout de l\'audiance:', err);
        this.toastr.error('Erreur lors de l\'ajout de l\'audience');
      },
    });
  }
  editaudiance(modal: any) {
    if (!this.editedAudience || !this.audianceForm.valid) {
      this.toastr.error('Invalid audience details or form data');
      return;
    }
  
    const formData = new FormData();
    
    formData.append('dateAudiance', this.audianceForm.get('date')?.value);
    formData.append('numero', this.audianceForm.get('numero')?.value);
    formData.append('description', this.audianceForm.get('description')?.value);
    formData.append('type', this.audianceForm.get('type')?.value);

    formData.append('tribunalId', this.audianceForm.get('tribunal')?.value);
  
    if (this.selectedFiles.length) {
      this.selectedFiles.forEach(file => {
        formData.append('files', file);
      });
    }
  
    this._audianceService.updateAudience(this.editedAudience._id, formData).subscribe({
      next: (value: any) => {
        const index = this.audiances.findIndex((a) => a._id === this.editedAudience._id);
        if (index > -1) {
          this.audiances[index] = value;  
          this.updatePagination(); // Update pagination after editing
          this.toastr.success('Audience updated successfully');
          modal.close();
          this.selectedFiles = [];  
        }
      },
      error: (err) => {
        console.error('Error updating audience:', err);
        this.toastr.error('Error updating audience');
      }
    });
  }
  
  
  
   deleteaudiance(id: String) {
    this._audianceService.deleteAudience(id).subscribe({
      next: (value) => {
        this.audiances = this.audiances.filter((audiance) => audiance._id !== id);
        this.updatePagination(); // Update pagination after deletion
        this.toastr.info('audiance deleted successfully');
      }, error: (err) => {
        console.log(err)
      }
    })
  }
  files: any[] = []
  openFiles(files: any) {
    files.forEach((file: any) => {
      this.files.push(`${environment.picUrl}${file}`)
    }); 
    const modalRef = this.modalService.open(this.fileModal);  
  }
   
  goBack() {
    console.log('GoBack clicked, affaireId:', this.affaireId);
    if (!this.affaireId) {
      console.error('No affaireId available');
      this.router.navigate(['/administrator/folder']);
      return;
    }

    this.affaireService.getAffaireById(this.affaireId).subscribe({ 
       next:(value:any)=>{
         console.log('Affaire data received:', value);
         if(value && value.data && value.data.folder?._id){ 
           console.log('Navigating to folder:', value.data.folder._id);
           // Naviguer vers la page affaires du dossier associé
           this.router.navigate(['/administrator/folder'], { 
             queryParams: { 
               folderId: value.data.folder._id,
               showAffaires: 'true'  // Paramètre pour ouvrir directement les affaires
             } 
           });
         } else {
           console.warn('No folder data found, navigating to folder list');
           this.router.navigate(['/administrator/folder']);
         }
       },error:(err)=>{ 
         console.error('Error getting affaire:', err);
         // Fallback navigation
         this.router.navigate(['/administrator/folder']);
       }
    })
  }
  goToAddAudiance() {
    // Navigation explicite vers la page d'ajout d'audience pour l'affaire courante
    this.router.navigate([`/administrator/audience/${this.affaireId}`]);
  }
  

}
