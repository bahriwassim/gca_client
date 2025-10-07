import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from '../../../core/service/auth.service';
import { DossiersService } from '../../../services/dossiers.service';
import { CreditService } from '../../../services/credit.service';
import { HonorrairesComponent } from '../foldermanagement/modals/honorraires/honorraires.component';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

interface Payment {
  _id?: string;
  part: number;
  date: string;
  method: string;
  natureTranche: string;
}

interface Credit {
  _id?: string;
  totalCredit: number;
  payedCredit: Payment[];
  client?: Client;
  affaire?: Affaire;
}

interface Client {
  _id: string;
  username: string;
  lastname: string;
  email: string;
  telephone1?: string;
  userProfile?: string;
}

interface Affaire {
  _id: string;
  numeroAffaire: number;
  natureAffaire: string;
}

@Component({
  selector: 'app-honorraire',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './honorraire.component.html',
  styleUrl: './honorraire.component.scss'
})
export class HonorraireComponent implements OnInit, OnDestroy {
  @ViewChild('paymentModal') paymentModal: any;

  // State properties
  currentUser: any;
  adminId: string = '';
  credits: Credit[] = [];
  clients: Client[] = [];
  affaires: Affaire[] = [];
  selectedClient: string = '';
  selectedAffaire: string = '';
  selectedClientInfo: Client | null = null;
  selectedCredit: Credit | null = null;
  searchTerm: string = '';
  filteredClients: Client[] = [];
  totalHonoraires: number = 0;

  private subscriptions: Subscription[] = [];

  credit: Credit = {
    totalCredit: 0,
    payedCredit: []
  };

  constructor(
    private modalService: NgbModal,
    private toastr: ToastrService,
    private _userService: AuthService,
    private _folderService: DossiersService,
    private _creditService: CreditService,
    private translateService: TranslateService
  ) {}

  ngOnInit(): void {
    // Diagnostic des traductions
    console.log('🔍 Diagnostic des traductions HONORAIRES:');
    console.log('Langue actuelle:', this.translateService.currentLang);
    console.log('Langue par défaut:', this.translateService.getDefaultLang());
    
    // Test des traductions clés
    const testKeys = [
      'AFFAIRES.HONORAIRES.TITLE',
      'AFFAIRES.HONORAIRES.SEARCH_CLIENT', 
      'AFFAIRES.HONORAIRES.CLIENT_IMAGE',
      'AFFAIRES.HONORAIRES.TOTAL',
      'AFFAIRES.HONORAIRES.AFFAIRE',
      'AFFAIRES.HONORAIRES.TOTAL_PAYE',
      'AFFAIRES.HONORAIRES.TRANCHE_PAYE',
      'AFFAIRES.HONORAIRES.MODIFIER'
    ];
    
    testKeys.forEach(key => {
      const translation = this.translateService.instant(key);
      console.log(`${key}: ${translation}`);
    });
    
    // Vérifier si les traductions sont chargées
    this.translateService.get('AFFAIRES.HONORAIRES.TITLE').subscribe({
      next: (translation) => {
        console.log('✅ Traduction AFFAIRES.HONORAIRES.TITLE chargée:', translation);
        if (translation === 'AFFAIRES.HONORAIRES.TITLE') {
          console.warn('⚠️ Traduction non trouvée - tentative de rechargement...');
          this.translateService.reloadLang(this.translateService.currentLang).subscribe(() => {
            console.log('🔄 Rechargement terminé');
            this.translateService.use(this.translateService.currentLang);
          });
        }
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement de AFFAIRES.HONORAIRES.TITLE:', error);
      }
    });

    this.currentUser = this._userService.getCurrentUser();
    if (this.currentUser?._id) {
      this.adminId = this.currentUser._id;
      this.loadClients(this.adminId);
      // Charger tous les crédits de l'avocat au démarrage
      this.loadCreditByAvocat(this.adminId);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private resetCreditState(): void {
    this.credit = {
      totalCredit: 0,
      payedCredit: []
    };
    this.selectedAffaire = '';
  }

  loadClients(id: string): void {
    const sub = this._userService.getAllClients(id).subscribe({
      next: (value: any) => {
        this.clients = value.data;
      },
      error: (err) => {
        this.toastr.error('Erreur lors du chargement des clients', 'Erreur');
        console.error('Error loading clients:', err);
      }
    });
    this.subscriptions.push(sub);
  }

  loadCreditByAvocat(id: string): void {
    const sub = this._creditService.getCreditByAvocat(id).subscribe({
      next: (res: any) => {
        console.log('Credits loaded by avocat:', res);
        this.credits = Array.isArray(res) ? res : (res.credits || res.data || []);
        this.calculateTotalHonoraires();
        if (this.credits.length === 0) {
          this.toastr.info('Aucun crédit trouvé pour cet avocat');
        }
      },
      error: (err) => {
        console.error('Error loading credits by avocat:', err);
        // Traiter l'erreur 404 comme une situation normale (aucun crédit)
        if (err.status === 404) {
          this.credits = [];
          this.calculateTotalHonoraires();
          this.toastr.info('Aucun crédit trouvé pour cet avocat');
        } else {
          // Pour les autres erreurs, afficher un message d'erreur
          this.toastr.error('Erreur lors du chargement des crédits');
        }
      }
    });
    this.subscriptions.push(sub);
  }

  loadCreditByClient(id: string): void {
    const sub = this._creditService.getCreditByClient(id).subscribe({
      next: (res: any) => {
        console.log('Credits loaded by client:', res);
        this.credits = Array.isArray(res) ? res : (res.credits || res.data || []);
        this.calculateTotalHonoraires();
        if (this.credits.length === 0) {
          this.toastr.info('Aucun crédit trouvé pour ce client');
        }
      },
      error: (err) => {
        console.error('Error loading credits by client:', err);
        // Traiter l'erreur 404 comme une situation normale (aucun crédit)
        if (err.status === 404) {
          this.credits = [];
          this.calculateTotalHonoraires();
          this.toastr.info('Aucun crédit trouvé pour ce client');
        } else {
          // Pour les autres erreurs, afficher un message d'erreur
          this.toastr.error('Erreur lors du chargement des crédits');
        }
      }
    });
    this.subscriptions.push(sub);
  }

  openModalFunction(content: any): void {
    this.resetCreditState();
    this.modalService.open(content, { 
      size: 'lg',
      backdrop: 'static'
    });
  }

  closeModalFunction(): void {
    this.resetCreditState();
    this.modalService.dismissAll();
  }

  onClientSelect(event: any): void {
    const clientId = event.target.value;
    if (!clientId) {
      this.affaires = [];
      return;
    }

    const sub = this._folderService.getFolderByClient(clientId).subscribe({
      next: (value: any) => {
        this.affaires = value;
        if (this.affaires.length === 0) {
          this.toastr.info('Aucune affaire trouvée pour ce client');
        }
      },
      error: (err) => {
        this.toastr.error('Erreur lors du chargement des affaires');
        console.error('Error loading folders:', err);
      }
    });
    this.subscriptions.push(sub);
  }

  addPayment(): void {
    if (this.credit.payedCredit.some(p => !p.part || !p.date || !p.method || !p.natureTranche)) {
      this.toastr.error('Veuillez remplir tous les champs du paiement actuel');
      return;
    }

    const newPayment: Payment = {
      part: 0,
      date: '',
      method: '',
      natureTranche: ''
    };
    this.credit.payedCredit.push(newPayment);
  }

  private validatePaymentTotal(): boolean {
    const totalPayed = this.credit.payedCredit.reduce((sum, payment) => sum + payment.part, 0);
    if (totalPayed > this.credit.totalCredit) {
      this.toastr.error('Le total des paiements ne peut pas dépasser le crédit total');
      return false;
    }
    return true;
  }

  saveCredit(): void {
    if (!this.selectedClient || !this.selectedAffaire) {
      this.toastr.error('Veuillez sélectionner un client et une affaire', 'Erreur');
      return;
    }

    if (!this.validatePaymentTotal()) {
      return;
    }

    const creditData = {
      totalCredit: this.credit.totalCredit,
      payedCredit: this.credit.payedCredit,
      client: this.selectedClient,
      affaire: this.selectedAffaire
    };

    const sub = this._creditService.postCredit(creditData).subscribe({
      next: (value) => {
        this.toastr.success('Crédit enregistré avec succès', 'Succès');
        this.resetCreditState();
        this.loadCreditByClient(this.selectedClient);
        this.closeModalFunction();
      },
      error: (err) => {
        this.toastr.error('Erreur lors de l\'enregistrement du crédit', 'Erreur');
        console.error('Error saving credit:', err);
      }
    });
    this.subscriptions.push(sub);
  }

  deleteCredit(id: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce crédit ?')) {
      const sub = this._creditService.deleteCredit(id).subscribe({
        next: () => {
          this.credits = this.credits.filter(item => item._id !== id);
          this.calculateTotalHonoraires();
          this.toastr.success('Crédit supprimé avec succès', 'Succès');
        },
        error: (err) => {
          this.toastr.error('Erreur lors de la suppression du crédit', 'Erreur');
          console.error('Error deleting credit:', err);
        }
      });
      this.subscriptions.push(sub);
    }
  }

  openHonorairesModal(client: any, affaire: any, credit: any): void {
    console.log('Opening honoraires modal with credit:', credit);
    const modalRef = this.modalService.open(HonorrairesComponent, {
      backdrop: 'static',
      size: 'xl'
    });

    // S'assurer que les objets passés sont complets et correctement structurés
    modalRef.componentInstance.credit = { ...credit };
    modalRef.componentInstance.client = client;
    modalRef.componentInstance.affaire = affaire;

    modalRef.result.then(
      result => {
        console.log('Modal closed with:', result);
        // Recharger les crédits du client après la fermeture du modal
        if (this.selectedClient) {
          this.loadCreditByClient(this.selectedClient);
        } else if (this.currentUser?._id) {
          this.loadCreditByAvocat(this.currentUser._id);
        }
      },
      reason => {
        console.log('Modal dismissed:', reason);
        // Recharger les crédits même si le modal est fermé sans validation
        if (this.selectedClient) {
          this.loadCreditByClient(this.selectedClient);
        } else if (this.currentUser?._id) {
          this.loadCreditByAvocat(this.currentUser._id);
        }
      }
    );
  }

  filterClients(): void {
    if (!this.searchTerm) {
      this.filteredClients = [];
      return;
    }

    const sub = this._userService.searchClient(this.adminId, this.searchTerm).subscribe({
      next: (value: any) => {
        this.filteredClients = value.data;
      },
      error: (err) => {
        this.toastr.error('Erreur lors de la recherche des clients', 'Erreur');
        console.error('Error searching clients:', err);
      }
    });
    this.subscriptions.push(sub);
  }

  selectClient(client: Client): void {
    this.selectedClient = client._id;
    this.selectedClientInfo = client;
    this.searchTerm = `${client.lastname} ${client.username}`;
    this.loadCreditByClient(client._id);
    this.filteredClients = [];
  }

  calculateTotalHonoraires(): void {
    this.totalHonoraires = this.credits.reduce((sum, credit) => sum + credit.totalCredit, 0);
  }

  openPaymentModal(item: Credit): void {
    this.selectedCredit = item;
    const modalRef = this.modalService.open(this.paymentModal, {
      size: 'lg',
      backdrop: 'static'
    });

    modalRef.result.then(
      () => {
        if (this.selectedClientInfo) {
          this.loadCreditByClient(this.selectedClientInfo._id);
        }
      },
      () => {
        if (this.selectedClientInfo) {
          this.loadCreditByClient(this.selectedClientInfo._id);
        }
      }
    );
  }

  removePayment(index: number): void {
    this.credit.payedCredit.splice(index, 1);
  }

  onAffaireSelect(): void {
    console.log('Affaire sélectionnée:', this.selectedAffaire);
  }

  removePaymentFromBd(index: number, trancheId: string | undefined): void {
    if (!this.selectedCredit?._id || !trancheId) {
      this.toastr.error('Crédit ou paiement non trouvé');
      return;
    }

    if (confirm('Êtes-vous sûr de vouloir supprimer ce paiement ?')) {
      const sub = this._creditService.deleteTranch(trancheId, this.selectedCredit._id).subscribe({
        next: () => {
          this.selectedCredit!.payedCredit.splice(index, 1);
          this.toastr.success('Paiement supprimé avec succès');
        },
        error: (err) => {
          this.toastr.error('Erreur lors de la suppression du paiement');
          console.error('Error removing payment:', err);
        }
      });
      this.subscriptions.push(sub);
    }
  }
}