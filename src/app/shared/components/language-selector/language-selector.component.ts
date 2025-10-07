import { Component } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-language-selector',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  template: `
    <div class="language-selector">
      <select class="form-select" [(ngModel)]="currentLang" (change)="changeLanguage()">
        <option value="fr">{{ 'GENERAL.FRENCH' | translate }}</option>
        <option value="ar">{{ 'GENERAL.ARABIC' | translate }}</option>
      </select>
    </div>
  `,
  styles: [`
    .language-selector {
      margin: 0 10px;
    }
    .form-select {
      padding: 0.25rem 0.5rem;
      font-size: 0.875rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      background-color: white;
    }
  `]
})
export class LanguageSelectorComponent {
  currentLang: string;

  constructor(private translate: TranslateService) {
    // Récupérer la langue sauvegardée ou utiliser la langue par défaut
    this.currentLang = localStorage.getItem('language') || 'fr';
    
    // Initialiser la langue
    this.translate.setDefaultLang('fr');
    this.translate.use(this.currentLang);
    
    // Appliquer la direction RTL si nécessaire
    this.updateDirection();
  }

  changeLanguage() {
    // Sauvegarder la langue sélectionnée
    localStorage.setItem('language', this.currentLang);
    
    // Changer la langue
    this.translate.use(this.currentLang);
    
    // Mettre à jour la direction
    this.updateDirection();
  }

  private updateDirection() {
    const isRTL = this.currentLang === 'ar';
    
    // Mettre à jour la direction du document
    document.documentElement.lang = this.currentLang;
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    
    // Mettre à jour la classe RTL sur le body
    if (isRTL) {
      document.body.classList.add('rtl');
      document.body.classList.remove('ltr');
    } else {
      document.body.classList.add('ltr');
      document.body.classList.remove('rtl');
    }
  }
} 