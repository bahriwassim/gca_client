import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SignalService } from './services/signal.service';
import { TranslateService } from '@ngx-translate/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, TranslateModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'angular-cga';
  translationsLoaded = false;

  constructor(private translate: TranslateService) {
    console.log('🔧 Initialisation du service de traduction...');
    
    // Définir les langues disponibles
    translate.addLangs(['fr', 'en', 'ar']);
    
    // Définir la langue par défaut
    translate.setDefaultLang('fr');

    // Récupérer la langue sauvegardée dans le localStorage ou utiliser la langue par défaut
    const savedLang = localStorage.getItem('language') || 'fr';
    const langToUse = ['fr', 'en', 'ar'].includes(savedLang) ? savedLang : 'fr';
    
    console.log(`🌐 Chargement de la langue: ${langToUse}`);
    
    // Charger les traductions de manière synchrone
    translate.use(langToUse).subscribe({
      next: (translations) => {
        console.log('✅ Traductions chargées avec succès');
        console.log('📋 Nombre de clés:', Object.keys(translations).length);
        this.translationsLoaded = true;
        
        // Appliquer les paramètres de langue au document
        document.documentElement.lang = langToUse;
        document.documentElement.dir = langToUse === 'ar' ? 'rtl' : 'ltr';
        localStorage.setItem('language', langToUse);
        
        // Test de vérification
        const testTranslation = translate.instant('AFFAIRES.TITLE');
        console.log('🧪 Test AFFAIRES.TITLE:', testTranslation);
        
        if (testTranslation === 'AFFAIRES.TITLE') {
          console.log('⚠️ Traduction non fonctionnelle - tentative de rechargement...');
          this.reloadTranslations();
        }
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement des traductions:', error);
        this.translationsLoaded = false;
        // Fallback sur le français
        translate.setDefaultLang('fr');
        translate.use('fr');
      }
    });
  }
  
  private reloadTranslations() {
    console.log('🔄 Rechargement forcé des traductions...');
    this.translate.reloadLang('fr').subscribe({
      next: (translations) => {
        console.log('✅ Rechargement réussi');
        this.translate.use('fr');
        this.translationsLoaded = true;
      },
      error: (error) => {
        console.error('❌ Échec du rechargement:', error);
      }
    });
  }
}
