import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class TranslationService {
  private currentLanguage = new BehaviorSubject<string>('fr');
  private translationsLoaded = new BehaviorSubject<boolean>(false);
  
  // Traductions de secours en cas d'échec de chargement
  private fallbackTranslations: { [key: string]: string } = {
    'AFFAIRES.TITLE': 'Affaires',
    'AFFAIRES.ADD_NEW': 'Ajouter une nouvelle affaire',
    'AFFAIRES.CASE_NUMBER': 'Numéro d\'affaire',
    'AFFAIRES.NATURE': 'Nature',
    'AFFAIRES.FEES': 'Honoraires',
    'AFFAIRES.OUTCOME': 'Résultat',
    'AFFAIRES.HEARINGS': 'Audiences',
    'AFFAIRES.FILE': 'Fichier',
    'AFFAIRES.ACTIONS': 'Actions',
    'AFFAIRES.EDIT': 'Modifier',
    'AFFAIRES.DELETE': 'Supprimer',
    'AFFAIRES.INVOICE': 'Générer facture',
    'AFFAIRES.PREVIOUS': 'Précédent',
    'AFFAIRES.NEXT': 'Suivant',
    'AFFAIRES.CIVIL_NATURES.JUDICIAL_SETTLEMENT': 'Règlement judiciaire',
    'AFFAIRES.CIVIL_NATURES.CIVIL_APPEAL': 'Appel civil',
    'AFFAIRES.COMMERCIAL_NATURES.COMMERCIAL': 'Commercial'
  };

  constructor(private translateService: TranslateService) {
    this.initializeTranslations();
  }

  private initializeTranslations() {
    console.log('🔧 Initialisation du service de traduction personnalisé');
    
    // Configuration de base
    this.translateService.addLangs(['fr', 'en', 'ar']);
    this.translateService.setDefaultLang('fr');
    
    // Chargement de la langue sauvegardée
    const savedLang = localStorage.getItem('language') || 'fr';
    this.setLanguage(savedLang);
  }

  setLanguage(language: string): Observable<any> {
    console.log(`🌐 Changement de langue vers: ${language}`);
    
    if (!['fr', 'en', 'ar'].includes(language)) {
      language = 'fr';
    }

    return this.translateService.use(language).pipe(
      map((translations) => {
        console.log('✅ Traductions chargées:', Object.keys(translations).length, 'clés');
        
        // Vérifier que les traductions essentielles sont présentes
        const testKey = 'AFFAIRES.TITLE';
        const testTranslation = this.translateService.instant(testKey);
        
        if (testTranslation === testKey) {
          console.log('⚠️ Traductions non fonctionnelles - utilisation du fallback');
          this.activateFallbackMode();
          this.translationsLoaded.next(false);
        } else {
          console.log('✅ Traductions fonctionnelles');
          this.translationsLoaded.next(true);
        }
        
        this.currentLanguage.next(language);
        localStorage.setItem('language', language);
        this.updateDocumentLanguage(language);
        
        return translations;
      }),
      catchError((error) => {
        console.error('❌ Erreur lors du chargement des traductions:', error);
        this.activateFallbackMode();
        this.translationsLoaded.next(false);
        return of(this.fallbackTranslations);
      })
    );
  }

  private activateFallbackMode() {
    console.log('🚨 Activation du mode de secours pour les traductions');
    
    // Remplacer directement dans le DOM
    setTimeout(() => {
      this.applyFallbackTranslations();
      // Répéter toutes les 2 secondes
      setInterval(() => this.applyFallbackTranslations(), 2000);
    }, 1000);
  }

  private applyFallbackTranslations() {
    let appliedCount = 0;
    
    document.querySelectorAll('*').forEach(element => {
      if (element.children.length === 0) {
        const text = element.textContent?.trim();
        if (text && this.fallbackTranslations[text]) {
          element.textContent = this.fallbackTranslations[text];
          appliedCount++;
        }
      }
    });
    
    if (appliedCount > 0) {
      console.log(`🔧 ${appliedCount} traductions de secours appliquées`);
    }
  }

  private updateDocumentLanguage(language: string) {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }

  getCurrentLanguage(): Observable<string> {
    return this.currentLanguage.asObservable();
  }

  getTranslationsLoaded(): Observable<boolean> {
    return this.translationsLoaded.asObservable();
  }

  instant(key: string): string {
    const translation = this.translateService.instant(key);
    
    // Si la traduction n'est pas trouvée, utiliser le fallback
    if (translation === key && this.fallbackTranslations[key]) {
      return this.fallbackTranslations[key];
    }
    
    return translation;
  }

  get(key: string): Observable<string> {
    return this.translateService.get(key).pipe(
      map(translation => {
        // Si la traduction n'est pas trouvée, utiliser le fallback
        if (translation === key && this.fallbackTranslations[key]) {
          return this.fallbackTranslations[key];
        }
        return translation;
      })
    );
  }

  forceReload() {
    console.log('🔄 Rechargement forcé des traductions');
    const currentLang = this.currentLanguage.value;
    
    return this.translateService.reloadLang(currentLang).pipe(
      map((translations) => {
        console.log('✅ Rechargement réussi');
        this.translateService.use(currentLang);
        this.translationsLoaded.next(true);
        return translations;
      }),
      catchError((error) => {
        console.error('❌ Échec du rechargement:', error);
        this.activateFallbackMode();
        return of(this.fallbackTranslations);
      })
    );
  }
} 