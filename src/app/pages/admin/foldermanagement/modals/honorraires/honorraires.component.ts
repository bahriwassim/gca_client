import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms'; // Added FormsModule for two-way data binding
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CreditService } from '../../../../../services/credit.service';
import { ToastrService } from 'ngx-toastr';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-honorraires',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './honorraires.component.html',
  styleUrls: ['./honorraires.component.scss']
})
export class HonorrairesComponent implements OnInit {
  @Input() client: any; 
  @Input() credit: any;
  @Input() affaire: any;
  total: any;
  edit: boolean = false;
  isLoading: boolean = false;

  // Correction: Use 'part' instead of 'tranche'
  newTranche = { part: null, date: '', method: '', natureTranche: '' };

  constructor(
    public activeModal: NgbActiveModal, 
    private _honorraireService: CreditService,
    private toastr: ToastrService,
    private translate: TranslateService
  ) {}

  ngOnInit(): void {
    console.log('HonorrairesComponent initialized with:', {
      client: this.client,
      affaire: this.affaire,
      credit: this.credit
    });
    
    // S'assurer que credit est un objet valide
    if (!this.credit || typeof this.credit !== 'object') {
      console.warn('Credit object is invalid, initializing empty credit object');
      this.credit = {
        totalCredit: 0,
        payedCredit: []
      };
    }
    
    // S'assurer que payedCredit est un tableau
    if (!Array.isArray(this.credit.payedCredit)) {
      console.warn('payedCredit is not an array, initializing empty array');
      this.credit.payedCredit = [];
    }
    
    // Si le crédit n'a pas d'ID, cela signifie qu'il est nouveau ou inexistant
    if (!this.credit._id) {
      this.isLoading = true;
      console.log('Creating new credit with client ID:', this.client?._id, 'and affaire ID:', this.affaire?._id);
      
      // Vérifier que client et affaire ont des IDs valides
      if (!this.client?._id || !this.affaire?._id) {
        console.error('Client or Affaire ID is missing');
        this.toastr.error(this.translate.instant('PAYMENT_MESSAGES.CREDIT_CREATE_ERROR'));
        this.isLoading = false;
        return;
      }
      
      // Créer un nouveau crédit dans la base de données
      const newCredit = {
        totalCredit: 0,
        payedCredit: [],
        client: this.client._id,
        affaire: this.affaire._id
      };
      
      this._honorraireService.postCredit(newCredit).subscribe({
        next: (createdCredit) => {
          console.log('Nouveau crédit créé:', createdCredit);
          if (createdCredit && createdCredit.newCredit) {
            this.credit = createdCredit.newCredit;
            // Mettre à jour l'affaire avec le nouveau crédit
            this.affaire.credit = this.credit;
            this.toastr.success(this.translate.instant('PAYMENT_MESSAGES.CREDIT_CREATED_SUCCESS'));
          } else {
            console.error('Réponse du serveur invalide:', createdCredit);
            this.toastr.error(this.translate.instant('PAYMENT_MESSAGES.INVALID_RESPONSE'));
          }
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Erreur lors de la création du crédit:', err);
          this.toastr.error(this.translate.instant('PAYMENT_MESSAGES.CREDIT_CREATE_ERROR_GENERIC'));
          this.isLoading = false;
        }
      });
    } else {
      // Si le crédit existe déjà, initialiser le total pour la modification
      this.total = this.credit.totalCredit;
    }
  }

  // Calculate total paid amount
  totalPayed(payments: { part: number; method: string; date: string }[]): number {
    if (!Array.isArray(payments)) return 0;
    return payments.reduce((total, payment) => {
      const partValue = Number(payment.part);
      return total + (isNaN(partValue) ? 0 : partValue);
    }, 0);
  }

  // Add new tranche to the credit - correction
  addTranche() {
    if (!this.newTranche.part || !this.newTranche.date || !this.newTranche.method) {
      this.toastr.warning(this.translate.instant('PAYMENT_MESSAGES.FILL_REQUIRED_FIELDS'));
      return;
    }

    if (!this.newTranche.natureTranche) {
      this.newTranche.natureTranche = 'Avance';
    }

    // Vérifier que le crédit a un ID
    if (!this.credit?._id) {
      this.toastr.error(this.translate.instant('PAYMENT_MESSAGES.CREDIT_ID_MISSING'));
      console.error('Error: credit ID is undefined or null');
      return;
    }

    this.isLoading = true;
    
    const record = {
      part: Number(this.newTranche.part),
      date: this.newTranche.date,
      method: this.newTranche.method,
      natureTranche: this.newTranche.natureTranche
    };

    console.log('Adding new tranche to credit ID:', this.credit._id);
    console.log('Tranche data:', JSON.stringify(record));

    // Call the service to add tranche to the backend
    this._honorraireService.addTranch(this.credit._id, record).subscribe({
      next: (value) => {
        console.log('Tranche added successfully, response:', value);
        this.isLoading = false;
        
        // Mettez à jour la liste locale avec la nouvelle tranche retournée par le backend
        if (value && value.payedCredit && Array.isArray(value.payedCredit) && value.payedCredit.length > 0) {
          // Si le serveur retourne la liste complète mise à jour
          this.credit.payedCredit = value.payedCredit;
          this.toastr.success(this.translate.instant('PAYMENT_MESSAGES.INSTALLMENT_ADDED'));
        } else if (value && value.newTranche) {
          // Si le serveur retourne uniquement la nouvelle tranche
          this.credit.payedCredit.push(value.newTranche);
          this.toastr.success(this.translate.instant('PAYMENT_MESSAGES.INSTALLMENT_ADDED'));
        } else {
          // Fallback si le backend ne retourne pas la structure attendue
          this.credit.payedCredit.push(record);
          this.toastr.success(this.translate.instant('PAYMENT_MESSAGES.INSTALLMENT_ADDED_LOCALLY'));
          console.warn('Format de réponse inattendu du serveur, ajout local uniquement');
        }
        
        // Réinitialiser le formulaire
        this.newTranche = { part: null, date: '', method: '', natureTranche: '' };
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Error adding tranche:', err);
        this.toastr.error(this.translate.instant('PAYMENT_MESSAGES.INSTALLMENT_ADD_ERROR'));
      }
    });
  }

  // Enable editing of honoraires
  editClient() {
    this.edit = true;
    this.total = this.credit?.totalCredit || 0;
  }

  // Save changes made to honoraires
  saveClient() {
    if (this.total === null || this.total === undefined) {
      this.toastr.warning(this.translate.instant('PAYMENT_MESSAGES.ENTER_VALID_AMOUNT'));
      return;
    }
    
    this.isLoading = true;
    this.edit = false;
    
    if (this.total !== this.credit.totalCredit) {
      this._honorraireService.updateTotal({ totalCredit: Number(this.total) }, this.credit._id).subscribe({
        next: (value) => {
          this.isLoading = false;
          this.credit.totalCredit = Number(this.total);
          this.toastr.success(this.translate.instant('PAYMENT_MESSAGES.TOTAL_UPDATED'));
        },
        error: (err) => {
          this.isLoading = false;
          console.error('Erreur lors de la mise à jour du montant total:', err);
          this.toastr.error(this.translate.instant('PAYMENT_MESSAGES.TOTAL_UPDATE_ERROR'));
        }
      });
    } else {
      this.isLoading = false;
    }
  }

  // Cancel edit mode
  cancelEdit() {
    this.edit = false;
  }

  // Close the modal
  close() {
    this.activeModal.close(this.credit);
  }

  // Enable editing of a specific tranche
  editTranche(payment: any) {
    payment.editMode = true;
    payment.editCopy = { ...payment };
  }

  // Save changes made to a tranche
  saveTranche(payment: any, creditId: any) {
    if (!payment.editCopy.part || !payment.editCopy.date || !payment.editCopy.method) {
      this.toastr.warning(this.translate.instant('PAYMENT_MESSAGES.ALL_FIELDS_REQUIRED'));
      return;
    }
    
    payment.editMode = false;
    this.isLoading = true;

    // Find the tranche (payment) in credit.payedCredit by its _id
    const trancheIndex = this.credit.payedCredit.findIndex((tranche: any) => tranche._id === payment._id);

    if (trancheIndex !== -1) {
      // Préparer l'objet à envoyer avec les données modifiées
      const trancheData = {
        part: Number(payment.editCopy.part),
        date: payment.editCopy.date,
        method: payment.editCopy.method,
        natureTranche: payment.editCopy.natureTranche
      };
      
      console.log('Sending tranche update:', trancheData);
      
      // Mettre à jour l'objet local de crédit avec les nouvelles valeurs
      this.credit.payedCredit[trancheIndex] = {
        _id: payment._id,
        ...trancheData
      };

      // Call the service to update the tranche in the backend
      this._honorraireService.updateTranche(payment._id, creditId, trancheData).subscribe({
        next: (value: any) => {
          this.isLoading = false;
          console.log('Tranche updated successfully:', value);
          this.toastr.success(this.translate.instant('PAYMENT_MESSAGES.INSTALLMENT_UPDATED'));
        },
        error: (err: any) => {
          this.isLoading = false;
          console.error('Error updating tranche:', err);
          this.toastr.error(this.translate.instant('PAYMENT_MESSAGES.INSTALLMENT_UPDATE_ERROR'));
          // Restaurer les valeurs précédentes en cas d'erreur
          this.credit.payedCredit[trancheIndex] = { ...payment.editCopy, _id: payment._id };
        }
      });
    } else {
      this.isLoading = false;
      console.error('Tranche not found!');
      this.toastr.error(this.translate.instant('PAYMENT_MESSAGES.INSTALLMENT_NOT_FOUND'));
    }
  }

  // Cancel edit mode for a tranche
  cancelEditTranche(payment: any) {
    if (payment.editCopy) {
      Object.assign(payment, payment.editCopy);
    }
    payment.editMode = false;
    delete payment.editCopy;
  }

  // Generate invoice (facture) for the payment
  generateFacture(credit: any, payment: any) {
    if (!credit || !payment) {
      this.toastr.error(this.translate.instant('PAYMENT_MESSAGES.MISSING_INVOICE_INFO'));
      return;
    }
    
    this.isLoading = true;
    
    this._honorraireService.getCreditInvoice(credit, payment).subscribe({
      next: (response: Blob) => {
        this.isLoading = false;
        const blob = new Blob([response], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `facture-${payment._id}.pdf`;
        a.click();

        window.URL.revokeObjectURL(url);
        this.toastr.success(this.translate.instant('PAYMENT_MESSAGES.INVOICE_GENERATED'));
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Error generating PDF:', err);
        this.toastr.error(this.translate.instant('PAYMENT_MESSAGES.INVOICE_GENERATE_ERROR'));
      }
    });
  }

  // Format date to be used in the input field (YYYY-MM-DD)
  formatDateForInput(date: any) {
    if (!date) return '';
    
    try {
      const d = new Date(date);
      if (isNaN(d.getTime())) return '';
      
      let month = '' + (d.getMonth() + 1);
      let day = '' + d.getDate();
      const year = d.getFullYear();

      if (month.length < 2) month = '0' + month;
      if (day.length < 2) day = '0' + day;

      return [year, month, day].join('-');
    } catch (e) {
      console.error('Error formatting date:', e);
      return '';
    }
  }

  // Format date in ISO format (YYYY-MM-DD)
  formatISODate(dateString: any) {
    if (!dateString) return '';
    
    try {
      if (typeof dateString === 'string' && dateString.includes('T')) {
        return dateString.split('T')[0];  // Extract just the date portion
      }
      return this.formatDateForInput(dateString);
    } catch (e) {
      console.error('Error formatting ISO date:', e);
      return '';
    }
  }
}
