import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ReservationService } from '../../../services/reservation.service';
import { RdvService } from '../../../services/rdv.service';
import { CommonModule } from '@angular/common';
import { TranslateStatusPipe } from '../../../utils/translateStatus.pipe';
import { TranslateModule } from '@ngx-translate/core';
import { IUser } from '../../../core/models/user';
import { AuthService } from '../../../core/service/auth.service';
import { DossiersService } from '../../../services/dossiers.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';

@Component({
  selector: 'app-rdv',
  standalone: true,
  imports: [CommonModule, TranslateStatusPipe, TranslateModule],
  templateUrl: './rdv.component.html',
  styleUrl: './rdv.component.scss'
})
export class RdvComponent implements OnInit {
  pendingRdvs: any[] = [];
  errorMessage: string ='';
  successMessage: string ='';
  currentUser !: IUser  | null ; 
  @ViewChild('modalTemplate') modalTemplate!: TemplateRef<any>;
  
  // Pagination properties
  page: number = 1;
  pageSize: number = 10;
  totalItems: number = 0;
  
  constructor(  private modalService: NgbModal, private rdvService: RdvService,
    private router: Router,  
     private _authService : AuthService , private folderService: DossiersService) { }
  adminId !:any

  ngOnInit(): void {
    this.currentUser = this._authService.getCurrentUser()  
    if(this.currentUser?._id){ 
       this.adminId = this.currentUser?._id
      this.loadPendingRdvs(this.currentUser._id);

    }

  }
  openModal(): void {
    this.modalService.open(this.modalTemplate, { size: 'lg' });
  }

  redirectToCreateAccount(): void {
    this.closeModal();
    this.router.navigate([`/administrator/compte-guest/${this.guestId}`]);  
  }
  loadPendingRdvs(id:any): void {
    this.rdvService.getPendingRdvs(id).subscribe(
      (data: any[]) => {
        // Filter out invalid records and sanitize data
        this.pendingRdvs = data.filter(rdv => rdv !== null)
          .map(rdv => {
            // Create a safe copy with default values
            return {
              ...rdv,
              displonibilty: rdv.displonibilty || { date: null },
              reservationTime: rdv.reservationTime || null,
              rdvBy: rdv.rdvBy || '',
              guest: rdv.guest || { firstName: '--', lastName: '--' },
              user: rdv.user || { username: '--', lastname: '--' },
              status: rdv.status || 'unknown',
              _id: rdv._id || ''
            };
          });
        console.log('Processed RDVs:', this.pendingRdvs);
        this.totalItems = this.pendingRdvs.length;
      },
      (error: any) => {
        console.error(error);
        if (error.status === 403) {
          this.errorMessage = 'Vous n\'êtes pas autorisé à accéder à ces données.';
        } else {
          this.errorMessage = 'Erreur lors de la récupération des rendez-vous en attente.';
        }
      }
    );
  }

  // Pagination methods
  onPageChange(newPage: number): void {
    if (newPage >= 1 && newPage <= this.getTotalPages()) {
      this.page = newPage;
      // If you have server-side pagination, reload data here
    }
  }

  getTotalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize);
  }

  getPaginatedItems(): any[] {
    const startIndex = (this.page - 1) * this.pageSize;
    const endIndex = Math.min(startIndex + this.pageSize, this.pendingRdvs.length);
    return this.pendingRdvs.slice(startIndex, endIndex);
  }

  getPaginationNumbers(): number[] {
    const pages = [];
    const totalPages = this.getTotalPages();
    
    // Show up to 5 page numbers
    const maxPagesToShow = 5;
    let startPage = Math.max(1, this.page - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);
    
    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  getClientIdFromLocalStorage(): number | null {
    const userString = localStorage.getItem('userconnected');
    if (userString) {
      const user = JSON.parse(userString);
      return user?.id;
    }
    return null;
  }

  confirmReservation(availabilityId: number): void {
    const clientId = this.getClientIdFromLocalStorage();
    if (clientId) {
      this.rdvService.confirmReservation(clientId, availabilityId).subscribe({
        next: (data: any) => {
          this.successMessage = 'Réservation confirmée avec succès!';
          this.errorMessage = '';
          this.loadPendingRdvs(this.adminId); 
     
        },
        error: (error: any) => {
          console.error(error);
          this.successMessage = '';
          this.errorMessage = 'Erreur lors de la confirmation de la réservation.';
        }
      });
    } else {
      this.errorMessage = 'Erreur: Utilisateur non connecté.';
    }
  }
guestId: any
  acceptRdv(rdv: any): void {
 console.log(rdv)
    this.guestId =''
    if (rdv.rdvBy === 'guest') {
      this.openModal(); 
      this.guestId = rdv.guest._id

    } else {
      const record : any ={
        'titleFolder': `${rdv.user.username} ${rdv.user.lastname}`, 
        'numberFolder': `${parseInt(rdv.user._id)}`  , 
        'client': `${rdv.user._id}`,
        'avocat':this.adminId
      }
       this.rdvService.acceptRdv(rdv._id).subscribe({
        next: (value) => {
          this.successMessage = 'Rendez-vous accepté avec succès!';
     
          this.folderService.createDossier(record).subscribe({
              next:(value)=>{
                    console.log(value)
              } , error:(err)=>{
                    console.log(err)
              }
          })
          this.loadPendingRdvs(this.adminId);
        },
        error: (error: any) => {
          console.error(error);
          this.errorMessage = 'Erreur lors de l\'acceptation du rendez-vous.';
        }
      });
    }
  }
  
  closeModal(): void {
    this.modalService.dismissAll(); // Close all modals
  }

  rejectRdv(id: String): void {
    this.rdvService.rejectRdv(id).subscribe({
      next: () => {
        this.successMessage = 'Rendez-vous rejeté avec succès!';
        this.errorMessage = '';
        this.loadPendingRdvs(this.adminId); 
      },
      error: (error: any) => {
        console.error(error);
        this.successMessage = '';
        this.errorMessage = 'Erreur lors du rejet du rendez-vous.';
      }
    });
  }
  delete(id: String): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer définitivement ce rendez-vous ?')) {
      this.rdvService.deleteRdv(id as string).subscribe({
        next: () => {
          this.successMessage = 'Rendez-vous supprimé avec succès !';
          this.errorMessage = '';
          this.loadPendingRdvs(this.adminId);
        },
        error: (error) => {
          console.error('Erreur suppression:', error);
          this.errorMessage = error.error?.message || 'Erreur lors de la suppression';
          this.successMessage = '';
        }
      });
    }
  }
}
