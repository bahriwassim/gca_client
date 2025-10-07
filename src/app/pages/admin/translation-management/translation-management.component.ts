import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';

interface TranslationKey {
  key: string;
  fr: string;
  ar: string;
  en: string;
  category: string;
  status: 'complete' | 'incomplete' | 'missing';
}

interface TranslationStats {
  total: number;
  complete: number;
  incomplete: number;
  missing: number;
  categories: string[];
}

@Component({
  selector: 'app-translation-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './translation-management.component.html',
  styleUrls: ['./translation-management.component.scss']
})
export class TranslationManagementComponent implements OnInit {
  
  translationKeys: TranslationKey[] = [];
  filteredKeys: TranslationKey[] = [];
  stats: TranslationStats = {
    total: 0,
    complete: 0,
    incomplete: 0,
    missing: 0,
    categories: []
  };
  
  searchForm: FormGroup;
  editForm: FormGroup;
  
  currentPage = 1;
  itemsPerPage = 20;
  totalPages = 0;
  
  selectedCategory = '';
  selectedStatus = '';
  searchTerm = '';
  
  languages = [
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'ar', name: 'العربية', flag: '🇹🇳' },
    { code: 'en', name: 'English', flag: '🇺🇸' }
  ];
  
  isLoading = false;
  showEditModal = false;
  editingKey: TranslationKey | null = null;

  constructor(
    private fb: FormBuilder,
    private translate: TranslateService,
    private http: HttpClient,
    private toastr: ToastrService
  ) {
    this.searchForm = this.fb.group({
      search: [''],
      category: [''],
      status: ['']
    });
    
    this.editForm = this.fb.group({
      key: [''],
      fr: [''],
      ar: [''],
      en: [''],
      category: ['']
    });
  }

  ngOnInit() {
    this.loadTranslations();
    this.setupFormSubscriptions();
  }

  private setupFormSubscriptions() {
    this.searchForm.valueChanges.subscribe(values => {
      this.searchTerm = values.search;
      this.selectedCategory = values.category;
      this.selectedStatus = values.status;
      this.filterTranslations();
    });
  }

  private async loadTranslations() {
    this.isLoading = true;
    
    try {
      // Charger les fichiers de traduction
      const [frData, arData, enData] = await Promise.all([
        this.loadLanguageFile('fr'),
        this.loadLanguageFile('ar'),
        this.loadLanguageFile('en')
      ]);
      
      // Analyser et créer la liste des clés
      this.translationKeys = this.analyzeTranslations(frData, arData, enData);
      this.calculateStats();
      this.filterTranslations();
      
    } catch (error) {
      console.error('Erreur lors du chargement des traductions:', error);
      this.toastr.error('Erreur lors du chargement des traductions');
    } finally {
      this.isLoading = false;
    }
  }

  private loadLanguageFile(lang: string): Promise<any> {
    return this.http.get(`./assets/i18n/${lang}.json`).toPromise();
  }

  private analyzeTranslations(frData: any, arData: any, enData: any): TranslationKey[] {
    const keys: TranslationKey[] = [];
    
    const extractKeys = (obj: any, prefix = '', category = 'GENERAL') => {
      Object.keys(obj).forEach(key => {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        
        if (typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
          extractKeys(obj[key], fullKey, key);
        } else {
          const frValue = this.getNestedValue(frData, fullKey) || '';
          const arValue = this.getNestedValue(arData, fullKey) || '';
          const enValue = this.getNestedValue(enData, fullKey) || '';
          
          const status = this.determineStatus(frValue, arValue, enValue);
          
          keys.push({
            key: fullKey,
            fr: frValue,
            ar: arValue,
            en: enValue,
            category: category,
            status: status
          });
        }
      });
    };
    
    extractKeys(frData);
    return keys;
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current && current[key], obj);
  }

  private determineStatus(fr: string, ar: string, en: string): 'complete' | 'incomplete' | 'missing' {
    const hasAll = fr && ar && en;
    const hasNone = !fr && !ar && !en;
    
    if (hasAll) return 'complete';
    if (hasNone) return 'missing';
    return 'incomplete';
  }

  private calculateStats() {
    this.stats = {
      total: this.translationKeys.length,
      complete: this.translationKeys.filter(k => k.status === 'complete').length,
      incomplete: this.translationKeys.filter(k => k.status === 'incomplete').length,
      missing: this.translationKeys.filter(k => k.status === 'missing').length,
      categories: [...new Set(this.translationKeys.map(k => k.category))]
    };
  }

  private filterTranslations() {
    let filtered = [...this.translationKeys];
    
    // Filtrer par terme de recherche
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(key => 
        key.key.toLowerCase().includes(term) ||
        key.fr.toLowerCase().includes(term) ||
        key.ar.includes(term) ||
        key.en.toLowerCase().includes(term)
      );
    }
    
    // Filtrer par catégorie
    if (this.selectedCategory) {
      filtered = filtered.filter(key => key.category === this.selectedCategory);
    }
    
    // Filtrer par statut
    if (this.selectedStatus) {
      filtered = filtered.filter(key => key.status === this.selectedStatus);
    }
    
    this.filteredKeys = filtered;
    this.totalPages = Math.ceil(filtered.length / this.itemsPerPage);
    this.currentPage = 1;
  }

  getPaginatedKeys(): TranslationKey[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.filteredKeys.slice(startIndex, startIndex + this.itemsPerPage);
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  editTranslation(key: TranslationKey) {
    this.editingKey = { ...key };
    this.editForm.patchValue(key);
    this.showEditModal = true;
  }

  saveTranslation() {
    if (this.editForm.valid && this.editingKey) {
      const formValue = this.editForm.value;
      
      // Mettre à jour la clé
      const keyIndex = this.translationKeys.findIndex(k => k.key === this.editingKey!.key);
      if (keyIndex !== -1) {
        this.translationKeys[keyIndex] = {
          ...this.translationKeys[keyIndex],
          ...formValue,
          status: this.determineStatus(formValue.fr, formValue.ar, formValue.en)
        };
        
        this.calculateStats();
        this.filterTranslations();
        this.closeEditModal();
        
        this.toastr.success('Traduction mise à jour avec succès');
      }
    }
  }

  closeEditModal() {
    this.showEditModal = false;
    this.editingKey = null;
    this.editForm.reset();
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'complete': return 'badge-success';
      case 'incomplete': return 'badge-warning';
      case 'missing': return 'badge-danger';
      default: return 'badge-secondary';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'complete': return 'Complet';
      case 'incomplete': return 'Incomplet';
      case 'missing': return 'Manquant';
      default: return 'Inconnu';
    }
  }

  exportTranslations() {
    const data = {
      stats: this.stats,
      keys: this.translationKeys,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translations-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  resetFilters() {
    this.searchForm.reset();
    this.filterTranslations();
  }

  runDiagnostic() {
    // Lancer le script de diagnostic
    if (window.translationDiagnostic) {
      window.translationDiagnostic.run();
    } else {
      this.toastr.info('Ouvrez la console pour exécuter le diagnostic');
      console.log('Exécutez: translationDiagnostic.run()');
    }
  }
}

// Déclaration pour TypeScript
declare global {
  interface Window {
    translationDiagnostic: any;
  }
} 