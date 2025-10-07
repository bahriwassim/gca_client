import { Component, OnInit } from '@angular/core';
import { CreditService } from '../../../services/credit.service';
import { AuthService } from '../../../core/service/auth.service';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-meshonorraire',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './meshonorraire.component.html',
  styleUrl: './meshonorraire.component.scss'
})
export class MeshonorraireComponent implements OnInit {
  credits: any[] = [];  
  currentUser: any;
  totalAmount: number = 0;
  isLoading: boolean = false;

  constructor(
    private _honnoraireService: CreditService, 
    private _authService: AuthService,
    private translateService: TranslateService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    console.log('🔧 Initialisation du composant meshonorraire');
    
    this.currentUser = this._authService.getCurrentUser();
    console.log('👤 Utilisateur actuel:', this.currentUser);
    
    if (!this.currentUser?._id) {
      console.error('❌ ID utilisateur manquant');
      this.toastr.error(this.translateService.instant('ERRORS.USER_ID_NOT_AVAILABLE') || 'ID utilisateur non disponible');
      return;
    }
    
    console.log(`✅ ID utilisateur trouvé: ${this.currentUser._id}`);
    this.getHonnoraireClient();
  }

  getHonnoraireClient() {
    this.isLoading = true;
    this._honnoraireService.getCreditByClient(this.currentUser._id).subscribe({
      next: (response) => {
        console.log('Réponse du service:', response);
        
        // Gérer la nouvelle structure de réponse du backend
        if (response && response.credits) {
          this.credits = response.credits;
          console.log('Credits extraits de response.credits:', this.credits);
        } else if (Array.isArray(response)) {
          this.credits = response;
          console.log('Credits directement en tableau:', this.credits);
        } else {
          this.credits = [];
          console.log('Aucun crédit trouvé, initialisation tableau vide');
        }
        
        this.calculateTotalAmount();
        this.isLoading = false;
        
        // Afficher message si aucun crédit
        if (this.credits.length === 0) {
          this.toastr.info(this.translateService.instant('AFFAIRES.HONORAIRES.NO_CREDITS') || 'Aucun honoraire trouvé');
        } else {
          console.log(`${this.credits.length} crédit(s) chargé(s) avec succès`);
        }
      },
      error: (err) => {
        console.error('Erreur lors du chargement des honoraires:', err);
        this.isLoading = false;
        this.credits = [];
        this.calculateTotalAmount();
        
        // Gestion d'erreur améliorée
        if (err.status === 0) {
          this.toastr.error('Impossible de contacter le serveur. Vérifiez votre connexion.');
        } else if (err.status === 404) {
          this.toastr.info('Aucun honoraire trouvé pour votre compte.');
        } else if (err.status >= 500) {
          this.toastr.error('Erreur serveur. Veuillez réessayer plus tard.');
        } else {
          this.toastr.error('Erreur lors du chargement des honoraires.');
        }
      }
    });
  }

  calculateTotalAmount() {
    this.totalAmount = 0;
    this.credits.forEach(item => {
      console.log('Calcul pour item:', item);
      if (item && typeof item.totalCredit === 'number') {
        this.totalAmount += item.totalCredit;
      } else if (item && typeof item.totalCredit === 'string') {
        this.totalAmount += Number(item.totalCredit) || 0;
      }
    });
    console.log('Total calculé:', this.totalAmount);
  }
}
