import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild , OnChanges, SimpleChanges, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { HonorrairesComponent } from '../../modals/honorraires/honorraires.component';
import { RouterModule } from '@angular/router';
import { environment } from '../../../../../../environments/environment';
import { AffaireService } from '../../../../../services/affaire.service';
import { PdfViewerModule } from 'ng2-pdf-viewer';
import { JustificationService } from '../../../../../services/justification.service';
import { ToastrService } from 'ngx-toastr';
import { AffaireStatus } from '../../../../../utils/justification';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

declare var window: any;

@Component({
  selector: 'app-affaires',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule, RouterModule, PdfViewerModule, TranslateModule
  ],
  templateUrl: './affaire.component.html',
  styleUrls: ['./affaires.component.scss'],
})
export class AffairesComponent implements OnInit, OnDestroy {
  @Input() items: any[] = [];
  @ViewChild('aboutissementDetailsModal') aboutissementDetailsModal!: TemplateRef<any>;
  @ViewChild('aboutissement') aboutissement!: TemplateRef<any>;
  @Input() affaires: any[] = [];
  @Input() selectedFolder: any = null;
  currentPage: number = 1;
  itemsPerPage: number = 5;
  totalItems: number = 0;
  totalPages: number = 0;
  modal: any;
  affaireForm!: FormGroup;
  affaireToEdit: any = null;
  aboutissementDetails: any;
  openedFile: any;
  justificationTypes = Object.values(AffaireStatus);
  situationClientOptions = [
    'Actif',
    'Inactif',
    'En Procédure',
    'En Rétablissement'
  ];

  degreOptions: { value: string, label: string }[] = [
    { value: 'premiere_instance', label: '' },
    { value: 'appel', label: '' },
    { value: 'Cassastion', label: '' },
    { value: 'demande_reexamen', label: '' },
    { value: 'opposition_premiere', label: '' },
    { value: 'opposition_appel', label: '' },
    { value: 'cantonal', label: '' } 
  ];

  statusClients: { value: string, label: string }[] = [
    { value: 'plaignant', label: '' },
    { value: 'accuse', label: '' },
  ];

  categoryOption: { value: string, label: string }[] = [
    { value: 'civil', label: '' },
    { value: 'pénale', label: '' },
    { value: 'commercial', label: '' },
    { value: 'immobilière', label: '' },
    { value: 'militaire', label: '' },
    { value: 'administrative', label: '' }
  ];

  natureAffaireOption: { value: string, label: string }[] = [
    // Initial options, seront mis à jour dynamiquement
  ];

  natureJugement: { value: string, label: string }[] = [
    { value: 'presence', label: '' },
    { value: 'absence', label: '' },
  ];

  // Mapping pour les catégories, degrés, phases et natures - sera traduit dynamiquement
  categoryMap: any = {
    'civil': {
      'premiere_instance': [
        { value: 'civile', labelKey: 'AFFAIRES.CIVIL_NATURES.CIVIL' },
        { value: 'ordre_de_paiement', labelKey: 'AFFAIRES.CIVIL_NATURES.PAYMENT_ORDER' },
        { value: 'divorce', labelKey: 'AFFAIRES.CIVIL_NATURES.DIVORCE' },
        { value: 'ordre_opposition', labelKey: 'AFFAIRES.CIVIL_NATURES.OPPOSITION_ORDER' },
        { value: 'reglement_judiciaire', labelKey: 'AFFAIRES.CIVIL_NATURES.JUDICIAL_SETTLEMENT' },
        { value: 'locations_commerciales', labelKey: 'AFFAIRES.CIVIL_NATURES.COMMERCIAL_LEASES' },
        { value: 'vente_immobilisations', labelKey: 'AFFAIRES.CIVIL_NATURES.SEIZED_PROPERTIES_SALE' },
        { value: 'professionnelles', labelKey: 'AFFAIRES.CIVIL_NATURES.PROFESSIONAL' },
        { value: 'urgent', labelKey: 'AFFAIRES.CIVIL_NATURES.URGENT' },
        { value: 'affaire_ordonnance', labelKey: 'AFFAIRES.CIVIL_NATURES.ORDINANCE_CASE' },
        { value: 'assurance_sociale', labelKey: 'AFFAIRES.CIVIL_NATURES.SOCIAL_INSURANCE' },
        { value: 'opposition_demande_reexamen', labelKey: 'AFFAIRES.CIVIL_NATURES.OPPOSITION_REVIEW_REQUEST' },
        { value: 'appels_accidents_travail', labelKey: 'AFFAIRES.CIVIL_NATURES.WORK_ACCIDENTS_APPEAL' },
        { value: 'appel_jugement_cantonal', labelKey: 'AFFAIRES.CIVIL_NATURES.CANTONAL_CIVIL_JUDGMENTS_APPEAL' },
        { value: 'etat_civil', labelKey: 'AFFAIRES.CIVIL_NATURES.CIVIL_STATUS' },
        { value: 'saisie_des_salaires_et_des_honoraires', labelKey: 'AFFAIRES.CIVIL_NATURES.WAGE_SEIZURE' }
      ],
      'appel': [
        { value: 'appel__affaires_civiles', labelKey: 'AFFAIRES.CIVIL_NATURES.CIVIL_APPEAL' }
      ],
      'cantonal': [
        { value: 'civil', labelKey: 'AFFAIRES.CIVIL_NATURES.CIVIL' },
        { value: 'ordre_de_paiement', labelKey: 'AFFAIRES.CIVIL_NATURES.PAYMENT_ORDER' },
        { value: 'saisie_salaires', labelKey: 'AFFAIRES.CIVIL_NATURES.WAGE_SEIZURE' },
        { value: 'ordres_opposition', labelKey: 'AFFAIRES.CIVIL_NATURES.OPPOSITION_ORDER' },
        { value: 'accident_travail', labelKey: 'AFFAIRES.CIVIL_NATURES.WORK_ACCIDENTS_APPEAL' },
        { value: 'urgent', labelKey: 'AFFAIRES.CIVIL_NATURES.URGENT' },
        { value: 'adoption', labelKey: 'AFFAIRES.CIVIL_NATURES.ADOPTION' }
      ]
    },
    'pénale': {
      'premiere_instance': {
        'Première instance': [
          { value: 'delit_premiere_instance', labelKey: 'AFFAIRES.PENAL_NATURES.MISDEMEANOR_FIRST_INSTANCE' },
          { value: 'justice_enfants', labelKey: 'AFFAIRES.PENAL_NATURES.CHILDREN_JUSTICE' }
        ],
        'Appel': [
          { value: 'delit_premiere_instance', labelKey: 'AFFAIRES.PENAL_NATURES.MISDEMEANOR_FIRST_INSTANCE' },
          { value: 'justice_enfants', labelKey: 'AFFAIRES.PENAL_NATURES.CHILDREN_JUSTICE' }
        ],
        'Opposition': [
          { value: 'delit_premiere_instance', labelKey: 'AFFAIRES.PENAL_NATURES.MISDEMEANOR_FIRST_INSTANCE' },
          { value: 'justice_enfants', labelKey: 'AFFAIRES.PENAL_NATURES.CHILDREN_JUSTICE' }
        ]
      },
      'appel': {
        'Appel': [
          { value: 'delit_appel', labelKey: 'AFFAIRES.PENAL_NATURES.MISDEMEANOR_APPEAL' }
        ],
        'Opposition sur Appel': [
          { value: 'delit_appel', labelKey: 'AFFAIRES.PENAL_NATURES.MISDEMEANOR_APPEAL' }
        ]
      },
      'cantonal': {
        'Première instance': [
          { value: 'delit_cantonal', labelKey: 'AFFAIRES.PENAL_NATURES.MISDEMEANOR_CANTONAL' }
        ],
        'Opposition': [
          { value: 'delit_cantonal', labelKey: 'AFFAIRES.PENAL_NATURES.MISDEMEANOR_CANTONAL' }
        ]
      }
    },
    'administrative': {
      'any': {
        'Urgence': [
          { value: 'normale', labelKey: 'AFFAIRES.ADMINISTRATIVE_NATURES.NORMAL' },
          { value: 'moment_a_autre', labelKey: 'AFFAIRES.ADMINISTRATIVE_NATURES.MOMENT_TO_ANOTHER' }
        ],
        'Affaire d\'opposition principale': [
          { value: 'opposition_decisions', labelKey: 'AFFAIRES.ADMINISTRATIVE_NATURES.OPPOSITION_DECISIONS' },
          { value: 'allegation_exces_priorite', labelKey: 'AFFAIRES.ADMINISTRATIVE_NATURES.ALLEGATION_EXCESS_PRIORITY' }
        ]
      }
    },
    'commercial': {
      'any': {
        '': [
          { value: 'commercial', labelKey: 'AFFAIRES.COMMERCIAL_NATURES.COMMERCIAL' }
        ]
      }
    },
    'immobilière': {
      'any': {
        '': [
          { value: 'mise_a_jour', labelKey: 'AFFAIRES.REAL_ESTATE_NATURES.UPDATE' },
          { value: 'enregistrement', labelKey: 'AFFAIRES.REAL_ESTATE_NATURES.REGISTRATION' },
          { value: 'difficulte_d_execution', labelKey: 'AFFAIRES.REAL_ESTATE_NATURES.EXECUTION_DIFFICULTY' },
          { value: 'opposition_conservation_fonciere', labelKey: 'AFFAIRES.REAL_ESTATE_NATURES.OPPOSITION_LAND_CONSERVATION' }
        ]
      }
    },
    'militaire': {
      'any': {
        '': [
          { value: 'militaire', labelKey: 'AFFAIRES.MILITARY_NATURES.MILITARY' }
        ]
      }
    }
  };

  // Options pour les phases basées sur la catégorie et le degré - avec des clés de traduction
  phaseOptions: { [category: string]: { [degree: string]: { value: string, labelKey: string }[] } } = {
    'civil': {
      'premiere_instance': [
        { value: 'premiere_instance', labelKey: 'AFFAIRES.PHASE_OPTIONS.FIRST_INSTANCE' }
      ],
      'appel': [
        { value: 'appel', labelKey: 'AFFAIRES.PHASE_OPTIONS.APPEAL' }
      ],
      'cantonal': [
        { value: 'cantonal', labelKey: 'AFFAIRES.PHASE_OPTIONS.FIRST_INSTANCE' }
      ]
    },
    'pénale': {
      'premiere_instance': [
        { value: 'premiere_instance', labelKey: 'AFFAIRES.PHASE_OPTIONS.FIRST_INSTANCE' },
        { value: 'appel', labelKey: 'AFFAIRES.PHASE_OPTIONS.APPEAL' },
        { value: 'opposition', labelKey: 'AFFAIRES.PHASE_OPTIONS.OPPOSITION' }
      ],
      'appel': [
        { value: 'appel', labelKey: 'AFFAIRES.PHASE_OPTIONS.APPEAL' },
        { value: 'opposition_appel', labelKey: 'AFFAIRES.PHASE_OPTIONS.OPPOSITION_APPEAL' }
      ],
      'cantonal': [
        { value: 'premiere_instance', labelKey: 'AFFAIRES.PHASE_OPTIONS.FIRST_INSTANCE' },
        { value: 'opposition', labelKey: 'AFFAIRES.PHASE_OPTIONS.OPPOSITION' }
      ]
    },
    'administrative': {
      'any': [
        { value: 'urgence', labelKey: 'AFFAIRES.PHASE_OPTIONS.URGENCY' },
        { value: 'opposition_principale', labelKey: 'AFFAIRES.PHASE_OPTIONS.MAIN_OPPOSITION' }
      ]
    },
    'commercial': {
      'any': []
    },
    'immobilière': {
      'any': []
    },
    'militaire': {
      'any': []
    }
  };

  availablePhases: { value: string, label: string }[] = [];

  // Labels dynamiques pour les champs de date
  dateConvocationLabel: string = 'AFFAIRES.ADD_CASE.CONVOCATION_DATE';
  dateInformationLabel: string = 'AFFAIRES.ADD_CASE.INFORMATION_DATE';

  isLoading: boolean = false; // Indicateur de chargement
  loadingError: string = ''; // Message d'erreur

  // Souscriptions pour les nettoyer lors de la destruction du composant
  private langChangeSubscription!: Subscription;

  constructor(
    private _justificationService: JustificationService,
    private toastr: ToastrService,
    private fb: FormBuilder,
    private modalService: NgbModal,
    private affaireService: AffaireService,
    private translateService: TranslateService
  ) { }

  ngOnInit(): void {
    this.affaireForm = this.fb.group({
      numeroAffaire: ['', Validators.required],
      natureAffaire: ['', Validators.required],
      category: ['', Validators.required],
      degre: ['', Validators.required],
      phase: [''], // Nouveau champ
      opposite: ['', Validators.required],
      statusClient: [''],
      dateDemande: [''],
      dateInformation: [''],
      dateConvocation: [''],
    });

    this.modal = new window.bootstrap.Modal(
      document.getElementById('addAffaireModal')
    );

    // Respecter la langue actuelle de l'utilisateur
    const currentLang = this.translateService.currentLang || localStorage.getItem('language') || 'fr';
    // Ne pas forcer le changement de langue, respecter le choix de l'utilisateur
    
    // Attendre que les traductions soient chargées
    setTimeout(() => {
      this.updateOptionLabels();
    }, 200);

    // Vérification de la traduction principale
    this.translateService.get('AFFAIRES.TITLE').subscribe({
      next: (translation) => {
        console.log('Traduction AFFAIRES.TITLE:', translation);
        if (!translation || translation === 'AFFAIRES.TITLE') {
          console.warn('Traductions non trouvées, tentative de rechargement...');
          // Recharger la langue actuelle au lieu de forcer le français
          const currentLang = this.translateService.currentLang || 'fr';
          this.translateService.reloadLang(currentLang).subscribe(() => {
            this.translateService.use(currentLang);
            setTimeout(() => this.updateOptionLabels(), 300);
          });
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des traductions:', error);
        this.forceUpdateLabels();
      }
    });

    // S'abonner aux changements de langue
    this.langChangeSubscription = this.translateService.onLangChange.subscribe(() => {
      console.log('Changement de langue détecté');
      this.updateOptionLabels();
    });

    // Abonnements aux changements de catégorie, degré et phase
    this.affaireForm.get('category')?.valueChanges.subscribe(() => {
      this.onCategoryChangeInternal();
    });

    this.affaireForm.get('degre')?.valueChanges.subscribe(() => {
      this.onDegreeChangeInternal();
    });

    this.affaireForm.get('phase')?.valueChanges.subscribe(() => {
      this.onPhaseChangeInternal();
    });
  }

  ngOnDestroy(): void {
    // Nettoyer les souscriptions pour éviter les fuites de mémoire
    if (this.langChangeSubscription) {
      this.langChangeSubscription.unsubscribe();
    }
  }



  // Méthode pour mettre à jour tous les labels des options
  updateOptionLabels() {
    // Forcer le rechargement des traductions en vérifiant plusieurs fois
    const titleTranslation = this.translateService.instant('AFFAIRES.TITLE');
    if (!titleTranslation || titleTranslation === 'AFFAIRES.TITLE') {
      // Réessayer jusqu'à 5 fois avec un délai croissant
      this.retryUpdateLabels(0);
      return;
    }

    // Mise à jour des options de degré
    this.degreOptions = [
      { value: 'premiere_instance', label: this.translateService.instant('AFFAIRES.DEGREE_OPTIONS.FIRST_INSTANCE') || 'Première instance' },
      { value: 'appel', label: this.translateService.instant('AFFAIRES.DEGREE_OPTIONS.APPEAL') || 'Appel' },
      { value: 'Cassastion', label: this.translateService.instant('AFFAIRES.DEGREE_OPTIONS.CASSATION') || 'Cassation' },
      { value: 'demande_reexamen', label: this.translateService.instant('AFFAIRES.DEGREE_OPTIONS.REVIEW_REQUEST') || 'Demande de réexamen' },
      { value: 'opposition_premiere', label: this.translateService.instant('AFFAIRES.DEGREE_OPTIONS.OPPOSITION_FIRST') || 'Opposition première' },
      { value: 'opposition_appel', label: this.translateService.instant('AFFAIRES.DEGREE_OPTIONS.OPPOSITION_APPEAL') || 'Opposition appel' },
      { value: 'cantonal', label: this.translateService.instant('AFFAIRES.DEGREE_OPTIONS.CANTONAL') || 'Cantonal' }
    ];

    // Mise à jour des options de statut client
    this.statusClients = [
      { value: 'plaignant', label: this.translateService.instant('AFFAIRES.CLIENT_STATUS.PLAINTIFF') || 'Demandeur' },
      { value: 'accuse', label: this.translateService.instant('AFFAIRES.CLIENT_STATUS.ACCUSED') || 'Accusé' },
    ];

    // Mise à jour des options de catégorie
    this.categoryOption = [
      { value: 'civil', label: this.translateService.instant('AFFAIRES.CATEGORY_OPTIONS.CIVIL') || 'Civil' },
      { value: 'pénale', label: this.translateService.instant('AFFAIRES.CATEGORY_OPTIONS.PENAL') || 'Pénal' },
      { value: 'commercial', label: this.translateService.instant('AFFAIRES.CATEGORY_OPTIONS.COMMERCIAL') || 'Commercial' },
      { value: 'immobilière', label: this.translateService.instant('AFFAIRES.CATEGORY_OPTIONS.REAL_ESTATE') || 'Immobilier' },
      { value: 'militaire', label: this.translateService.instant('AFFAIRES.CATEGORY_OPTIONS.MILITARY') || 'Militaire' },
      { value: 'administrative', label: this.translateService.instant('AFFAIRES.CATEGORY_OPTIONS.ADMINISTRATIVE') || 'Administratif' }
    ];

    // Mise à jour des options de nature de jugement
    this.natureJugement = [
      { value: 'presence', label: this.translateService.instant('AFFAIRES.JUDGMENT_NATURE.PRESENCE') || 'Présence' },
      { value: 'absence', label: this.translateService.instant('AFFAIRES.JUDGMENT_NATURE.ABSENCE') || 'Absence' },
    ];
    
    // Si une catégorie et un degré sont déjà sélectionnés, mettre à jour les phases disponibles
    const category = this.affaireForm?.get('category')?.value;
    const degree = this.affaireForm?.get('degre')?.value;
    if (category && degree) {
      this.availablePhases = this.getAvailablePhases(category, degree);
    }
    
    // Mettre à jour les options de nature d'affaire si une catégorie est déjà sélectionnée
    if (category) {
      this.updateNatureAffaireOptions();
    }

    // Mettre à jour les labels des dates
    this.updateDateLabels();
  }

  // Méthode pour réessayer le chargement des traductions
  private retryUpdateLabels(attempt: number) {
    if (attempt > 5) {
      console.warn('Impossible de charger les traductions après 5 tentatives');
      return;
    }
    
    setTimeout(() => {
      const titleTranslation = this.translateService.instant('AFFAIRES.TITLE');
      if (titleTranslation && titleTranslation !== 'AFFAIRES.TITLE') {
        this.forceUpdateLabels();
      } else {
        this.retryUpdateLabels(attempt + 1);
      }
    }, 200 * (attempt + 1)); // Délai croissant
  }

  // Forcer la mise à jour des labels même si les traductions semblent vides
  private forceUpdateLabels() {
    console.log('Forçage de la mise à jour des labels...');
    
    // Mise à jour des options de degré avec des valeurs par défaut si les traductions échouent
    this.degreOptions = [
      { value: 'premiere_instance', label: this.translateService.instant('AFFAIRES.DEGREE_OPTIONS.FIRST_INSTANCE') || 'Première instance' },
      { value: 'appel', label: this.translateService.instant('AFFAIRES.DEGREE_OPTIONS.APPEAL') || 'Appel' },
      { value: 'Cassastion', label: this.translateService.instant('AFFAIRES.DEGREE_OPTIONS.CASSATION') || 'Cassation' },
      { value: 'demande_reexamen', label: this.translateService.instant('AFFAIRES.DEGREE_OPTIONS.REVIEW_REQUEST') || 'Demande de réexamen' },
      { value: 'opposition_premiere', label: this.translateService.instant('AFFAIRES.DEGREE_OPTIONS.OPPOSITION_FIRST') || 'Opposition première' },
      { value: 'opposition_appel', label: this.translateService.instant('AFFAIRES.DEGREE_OPTIONS.OPPOSITION_APPEAL') || 'Opposition appel' },
      { value: 'cantonal', label: this.translateService.instant('AFFAIRES.DEGREE_OPTIONS.CANTONAL') || 'Cantonal' }
    ];

    // Mise à jour des options de statut client
    this.statusClients = [
      { value: 'plaignant', label: this.translateService.instant('AFFAIRES.CLIENT_STATUS.PLAINTIFF') || 'Demandeur' },
      { value: 'accuse', label: this.translateService.instant('AFFAIRES.CLIENT_STATUS.ACCUSED') || 'Accusé' },
    ];

    // Mise à jour des options de catégorie
    this.categoryOption = [
      { value: 'civil', label: this.translateService.instant('AFFAIRES.CATEGORY_OPTIONS.CIVIL') || 'Civil' },
      { value: 'pénale', label: this.translateService.instant('AFFAIRES.CATEGORY_OPTIONS.PENAL') || 'Pénal' },
      { value: 'commercial', label: this.translateService.instant('AFFAIRES.CATEGORY_OPTIONS.COMMERCIAL') || 'Commercial' },
      { value: 'immobilière', label: this.translateService.instant('AFFAIRES.CATEGORY_OPTIONS.REAL_ESTATE') || 'Immobilier' },
      { value: 'militaire', label: this.translateService.instant('AFFAIRES.CATEGORY_OPTIONS.MILITARY') || 'Militaire' },
      { value: 'administrative', label: this.translateService.instant('AFFAIRES.CATEGORY_OPTIONS.ADMINISTRATIVE') || 'Administratif' }
    ];

    // Mise à jour des options de nature de jugement
    this.natureJugement = [
      { value: 'presence', label: this.translateService.instant('AFFAIRES.JUDGMENT_NATURE.PRESENCE') || 'Présence' },
      { value: 'absence', label: this.translateService.instant('AFFAIRES.JUDGMENT_NATURE.ABSENCE') || 'Absence' },
    ];
    
    // Si une catégorie et un degré sont déjà sélectionnés, mettre à jour les phases disponibles
    const category = this.affaireForm?.get('category')?.value;
    const degree = this.affaireForm?.get('degre')?.value;
    if (category && degree) {
      this.availablePhases = this.getAvailablePhases(category, degree);
    }
    
    // Mettre à jour les options de nature d'affaire si une catégorie est déjà sélectionnée
    if (category) {
      this.updateNatureAffaireOptions();
    }

    // Mettre à jour les labels des dates
    this.updateDateLabels();
  }

  // Méthodes internes pour gérer les changements de catégorie, de degré et de phase
  onCategoryChangeInternal() {
    const selectedCategory = this.affaireForm.get('category')?.value;
    const selectedDegree = this.affaireForm.get('degre')?.value;

    this.affaireForm.patchValue({ phase: '', natureAffaire: '' });
    this.availablePhases = this.getAvailablePhases(selectedCategory, selectedDegree);
    this.updateNatureAffaireOptions();

    this.updateDateLabels();
  }

  onDegreeChangeInternal() {
    const selectedCategory = this.affaireForm.get('category')?.value;
    const selectedDegree = this.affaireForm.get('degre')?.value;

    this.affaireForm.patchValue({ phase: '', natureAffaire: '' });
    this.availablePhases = this.getAvailablePhases(selectedCategory, selectedDegree);
    this.updateNatureAffaireOptions();

    this.updateDateLabels();
  }

  onPhaseChangeInternal() {
    this.updateNatureAffaireOptions();
    this.updateDateLabels();
  }

  // Méthode pour forcer la mise à jour des phases avec les nouvelles traductions
  updatePhasesWithTranslations() {
    const category = this.affaireForm?.get('category')?.value;
    const degree = this.affaireForm?.get('degre')?.value;
    
    if (category && degree) {
      this.availablePhases = this.getAvailablePhases(category, degree);
    } else if (category) {
      this.availablePhases = this.getAvailablePhases(category, 'any');
    }
  }

  // Méthode pour obtenir les phases disponibles en fonction de la catégorie et du degré
  getAvailablePhases(category: string, degree: string): { value: string, label: string }[] {
    let phaseOptionsArray: { value: string, labelKey: string }[] = [];
    
    if (category === 'administrative') {
      phaseOptionsArray = this.phaseOptions['administrative']['any'];
    } else if (['commercial', 'immobilière', 'militaire'].includes(category)) {
      phaseOptionsArray = this.phaseOptions[category]?.['any'] || [];
    } else {
      phaseOptionsArray = this.phaseOptions[category]?.[degree] || [];
    }
    
    // Traduire les options de phase avec gestion d'erreur
    return phaseOptionsArray.map(phase => {
      const translation = this.translateService.instant(phase.labelKey);
      return {
        value: phase.value,
        label: translation && translation !== phase.labelKey ? translation : phase.labelKey
      };
    });
  }

  // Méthode pour convertir une chaîne en slug (optionnel)
  slugify(text: string): string {
    return text.toLowerCase().replace(/ /g, '_').replace(/[^\w-]+/g, '');
  }

  // Méthode pour mettre à jour les options de Nature d'Affaire
  updateNatureAffaireOptions() {
    const category = this.affaireForm.get('category')?.value;
    const degree = this.affaireForm.get('degre')?.value;
    const phase = this.affaireForm.get('phase')?.value;
    this.natureAffaireOption = []; // Réinitialiser les options

    if (this.categoryMap[category]) {
      let natureOptionsArray: { value: string, labelKey: string }[] = [];
      
      if (['commercial', 'immobilière', 'militaire'].includes(category)) {
        // Pas de phases, natures prédéfinies
        if (this.categoryMap[category]['any'] && this.categoryMap[category]['any']['']) {
          natureOptionsArray = this.categoryMap[category]['any'][''];
        }
      } else if (category === 'administrative') {
        if (phase && this.categoryMap[category]['any'][phase]) {
          natureOptionsArray = this.categoryMap[category]['any'][phase];
        }
      } else if (category === 'civil') {
        if (degree && this.categoryMap[category][degree]) {
          natureOptionsArray = this.categoryMap[category][degree];
        }
      } else if (category === 'pénale') {
        if (degree && phase && this.categoryMap[category][degree][phase]) {
          natureOptionsArray = this.categoryMap[category][degree][phase];
        }
      }
      
      // Traduire les options de nature d'affaire
      this.natureAffaireOption = natureOptionsArray.map(nature => ({
        value: nature.value,
        label: this.translateService.instant(nature.labelKey)
      }));
      
      if (!this.natureAffaireOption.length && category) {
        // Si aucune option n'est disponible pour la combinaison, utiliser au moins la catégorie
        this.natureAffaireOption = [{ 
          value: category, 
          label: this.translateService.instant(`AFFAIRES.CATEGORY_OPTIONS.${category.toUpperCase()}`) 
        }];
      }
    }
  }

  // Méthode pour mettre à jour les labels des champs de date
  updateDateLabels() {
    const category = this.affaireForm.get('category')?.value;
    const degree = this.affaireForm.get('degre')?.value;

    // Réinitialiser les labels
    this.dateConvocationLabel = 'AFFAIRES.ADD_CASE.CONVOCATION_DATE';
    this.dateInformationLabel = 'AFFAIRES.ADD_CASE.INFORMATION_DATE';

    if (category === 'civil' && degree === 'appel') {
      this.dateConvocationLabel = 'AFFAIRES.ADD_CASE.AUDIENCE_NOTIFICATION_DATE';
    }

    if (category === 'pénale' && degree === 'Cassastion') {
      this.dateInformationLabel = 'AFFAIRES.ADD_CASE.INFORMATION_DATE';
    }
  }

      // Pagination methods
  getPaginatedAffaires(): any[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.affaires.slice(startIndex, endIndex);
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
    this.totalItems = this.affaires.length;
    this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
    // Reset to first page if current page is beyond total pages
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = 1;
    }
  }

    // Méthode pour ouvrir le modal d'ajout
  openModal() {
    this.resetAffaireForm();
    this.modal.show();
  }

  // Méthode pour réinitialiser le formulaire
  resetAffaireForm() {
    this.affaireForm.reset({
      numeroAffaire: '',
      natureAffaire: '',
      category: '',
      degre: '',
      phase: '',
      opposite: '',
      statusClient: '',
      dateDemande: '',
      dateInformation: '',
      dateConvocation: '',
    });
    this.affaireToEdit = null;
    this.availablePhases = [];
    this.natureAffaireOption = [];
    this.updateDateAffaireOptions();
  }

  // Méthode pour initialiser les options de natureAffaire lors de la réinitialisation
  updateDateAffaireOptions() {
    const category = this.affaireForm.get('category')?.value;
    if (category === 'immobilière' && this.categoryMap['immobilière']?.['any']?.['']) {
      // Traduire les options avec clé de traduction
      this.natureAffaireOption = this.categoryMap['immobilière']['any'][''].map((nature: { value: string, labelKey: string }) => ({
        value: nature.value,
        label: this.translateService.instant(nature.labelKey)
      }));
    } else if (category === 'commercial' && this.categoryMap['commercial']?.['any']?.['']) {
      this.natureAffaireOption = this.categoryMap['commercial']['any'][''].map((nature: { value: string, labelKey: string }) => ({
        value: nature.value,
        label: this.translateService.instant(nature.labelKey)
      }));
    } else if (category === 'militaire' && this.categoryMap['militaire']?.['any']?.['']) {
      this.natureAffaireOption = this.categoryMap['militaire']['any'][''].map((nature: { value: string, labelKey: string }) => ({
        value: nature.value,
        label: this.translateService.instant(nature.labelKey)
      }));
    } else {
      this.natureAffaireOption = [];
    }
  }

  // Méthode pour ouvrir les détails du jugement
  openDetailsJugement(aboutissement: any) {
    console.log(aboutissement, "aboutiss");
    this.modalService.open(this.aboutissementDetailsModal);
    this.aboutissementDetails = aboutissement;
  }

  // Méthode pour ouvrir le modal des honoraires
  openHonorairesModal(client: any, affaire: any) {
    console.log('Ouverture du modal des honoraires pour:', {
      affaire: affaire,
      client: client
    });
    
    if (!client || !client._id) {
      this.toastr.error('Client invalide. Impossible d\'ouvrir les honoraires.');
      console.error('Client invalide ou ID client manquant', client);
      return;
    }

    if (!affaire || !affaire._id) {
      this.toastr.error('Affaire invalide. Impossible d\'ouvrir les honoraires.');
      console.error('Affaire invalide ou ID affaire manquant', affaire);
      return;
    }
    
    // Vérifier si le crédit existe, sinon initialiser un objet vide
    if (!affaire.credit) {
      console.log('Crédit non défini pour cette affaire, initialisation d\'un objet credit vide');
      
      // Créer un objet de crédit temporaire qui sera utilisé pour l'initialisation
      // Le vrai crédit sera créé côté serveur lors de l'initialisation du composant HonorrairesComponent
      affaire.credit = {
        totalCredit: 0,
        payedCredit: [],
        client: client,
        affaire: affaire
      };
      
      console.log('Crédit temporaire créé:', affaire.credit);
    }

    // Ouvrir le modal avec les paramètres
    const modalRef = this.modalService.open(HonorrairesComponent, {
      backdrop: 'static',
      size: 'xl'
    });

    // Passer les données au composant
    modalRef.componentInstance.credit = affaire.credit;
    modalRef.componentInstance.client = client;
    modalRef.componentInstance.affaire = affaire;
    
    console.log('Modal des honoraires ouvert avec les données:', {
      credit: affaire.credit,
      client: client,
      affaire: affaire
    });

    // Gérer la fermeture du modal
    modalRef.result.then(
      result => {
        console.log('Modal des honoraires fermé avec résultat:', result);
        
        // Si un résultat est retourné (crédit mis à jour), mettre à jour l'affaire
        if (result) {
          affaire.credit = result;
        }
        
        // Rafraîchir les données de l'affaire après fermeture
        this.getAffairesByDossierId(this.selectedFolder._id);
      },
      reason => {
        console.log('Modal des honoraires fermé sans résultat:', reason);
        // Rafraîchir même en cas d'annulation
        this.getAffairesByDossierId(this.selectedFolder._id);
      }
    );
  }

  // Méthode pour ouvrir le modal PDF
  openPdfModal(url: any, content: TemplateRef<any>) {
    this.openedFile = `${environment.picUrl}${url}`;
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' }).result.then(
      (result) => {
        console.log(`Closed with: ${result}`);
      },
      (reason) => {
        // Gérer la raison du rejet si nécessaire
      }
    );
  }

  // Méthode pour éditer une affaire
  editAffaire(affaire: any) {
    this.affaireToEdit = affaire;

    console.log(affaire, "okkk");
    // Convertir les champs de date au format 'yyyy-MM-dd' pour les inputs de date
    const patchedAffaire = {
      ...affaire,
      dateDemande: affaire.dateDemande ? this.formatDate(affaire.dateDemande) : '',
      dateInformation: affaire.dateInformation ? this.formatDate(affaire.dateInformation) : '',
      dateConvocation: affaire.dateConvocation ? this.formatDate(affaire.dateConvocation) : ''
    };
    this.affaireForm.patchValue(patchedAffaire);

    // Définir les phases disponibles en fonction de la catégorie et du degré
    this.availablePhases = this.getAvailablePhases(affaire.category, affaire.degre);
    
    // Mettre à jour les options de nature d'affaire selon la catégorie, le degré et la phase
    this.updateNatureAffaireOptions();

    this.updateDateLabels();

    this.modal.show();
  }

  // Méthode pour formater les dates
  formatDate(date: string): string {
    const d = new Date(date);
    const month = '' + (d.getMonth() + 1);
    const day = '' + d.getDate();
    const year = d.getFullYear();

    return [year, (month.length < 2 ? '0' : '') + month, (day.length < 2 ? '0' : '') + day].join('-');
  }

  // Méthode pour annuler l'édition
  cancelEdit() {
    this.affaireForm.reset();
    this.affaireToEdit = null;
  }

  // Méthode pour supprimer une affaire
  deleteAffaire(affaireId: number) {
    this.affaireService.deleteAffaire(affaireId).subscribe({
      next: () => {
        this.affaires = this.affaires.filter(aff => aff._id !== affaireId);
        this.updatePagination(); // Update pagination after deletion
        this.toastr.success('Affaire supprimée avec succès');
      },
      error: (err) => {
        console.error(err);
        this.toastr.error(this.translateService.instant('AFFAIRES.ERRORS.DELETE_FAILED'));
      }
    });
  }

  // Méthode pour ouvrir l'aboutissement
  openAboutissement(aboutissement: any) {
    this.aboutissementId = aboutissement._id;
    console.log(aboutissement, "aboutiissement");
    this.justification.type = aboutissement.type;
    this.justification.avocatAssocie = aboutissement.avocatAssocie;
    this.justification.dateInformation = aboutissement.dateInformation ? this.formatDate(aboutissement.dateInformation) : '';
    this.justification.natureJugement = aboutissement?.natureJugement;
    this.justification.situationClient = aboutissement?.situationClient;
    this.justification.date = aboutissement.date ? this.formatDate(aboutissement.date) : '';

    this.modalService.open(this.aboutissement);
  }

  pdfJugement: any;
  aboutissementId: any;

  // Méthode pour ouvrir un PDF
  openPdf(url: string) {
    this.pdfJugement = `${environment.picUrl}${url}`;
    console.log(this.pdfJugement, "pdf");
  }

  // Objet de justification
  justification = {
    type: '',
    date: '',
    dateInformation: '',
    natureJugement: '',
    situationClient: '',
    avocatAssocie: '',
  };

  selectedDateType: string = '';

  // Méthode pour gérer le changement de type de justification
  onTypeChange() {
    this.selectedDateType = '';
  }

  // Méthode pour gérer le changement de type de date si nécessaire
  onDateTypeChange() {
    // Vous pouvez ajouter une logique supplémentaire si nécessaire
  }

  selectedJugement: any;

  // Méthode pour gérer le changement de fichier pour le jugement
  onFileChangeJugement(event: any) {
    const file = event.target.files[0];

    if (file) {
      this.selectedJugement = file;
    }
  }

  // Méthode pour confirmer l'aboutissement
  confirmAboutissement(modal: any) {
    if (this.justification.type !== 'Jugee') {
      const record = {
        type: this.justification.type
      };

      this._justificationService.updateJustification(this.aboutissementId, record).subscribe({
        next: (value) => {
          this.affaires.forEach(item => {
            if (item.aboutissement._id === this.aboutissementId) {
              item.aboutissement = value;
            }
          });
          this.toastr.success('Modification réussie');
          this.modalService.dismissAll();
        },
        error: (err) => {
          this.toastr.error('Erreur lors de la modification');
        }
      });
    } else {
      const formData = new FormData();

      if (this.justification.date) {
        formData.append('date', this.justification.date);
      }
      if (this.justification.type) {
        formData.append('type', this.justification.type);
      }
      if (this.selectedJugement) {
        formData.append('file', this.selectedJugement);
      }

      if (this.justification.natureJugement) {
        formData.append('natureJugement', this.justification.natureJugement);
      }

      if (this.justification.dateInformation) {
        formData.append('dateInformation', this.justification.dateInformation);
      }
      if (this.justification.avocatAssocie) {
        formData.append('avocatAssocie', this.justification.avocatAssocie);
      }

      this._justificationService.updateJustification(this.aboutissementId, formData).subscribe({
        next: (value) => {
          this.toastr.success('Modification réussie');
          this.modalService.dismissAll();
          this.affaires.forEach(item => {
            if (item.aboutissement._id === this.aboutissementId) {
              item.aboutissement = value;
            }
          });
        },
        error: (err) => {
          this.toastr.error('Erreur lors de la modification');
        }
      });
    }
  }

  selectedFiles!: File;

  // Méthode pour gérer le changement de fichier lors de l'ajout/modification d'une affaire
  onFileChange(event: any) {
    this.selectedFiles = event.target.files[0];
  }

  // Méthode pour mettre à jour une affaire
  updateAffaire() {
    if (this.affaireForm.valid && this.affaireToEdit) {
      // Extraire les valeurs du formulaire
      const { numeroAffaire, natureAffaire, category, degre, phase, statusClient, dateDemande, dateInformation, dateConvocation } = this.affaireForm.value;

      // Vérifier si une autre affaire avec les mêmes propriétés existe
      const duplicateAffaire = this.affaires.some(
        (aff) =>
          aff._id !== this.affaireToEdit._id && // S'assurer que ce n'est pas l'affaire en cours d'édition
          aff.numeroAffaire === numeroAffaire &&
          aff.natureAffaire === natureAffaire &&
          aff.category === category &&
          aff.degre === degre &&
          aff.phase === phase
      );

      if (duplicateAffaire) {
        // Afficher un message d'avertissement si un doublon est trouvé
        this.toastr.error('Une affaire avec les mêmes détails existe déjà.');
        return; // Empêcher la mise à jour
      }

      // Créer l'objet affaire mis à jour
      const updatedAffaire = {
        ...this.affaireToEdit, // Commencer avec l'affaire existante
        numeroAffaire: numeroAffaire || this.affaireToEdit.numeroAffaire,
        natureAffaire: natureAffaire || this.affaireToEdit.natureAffaire,
        category: category || this.affaireToEdit.category,
        degre: degre || this.affaireToEdit.degre,
        phase: phase || this.affaireToEdit.phase,
        statusClient: statusClient || this.affaireToEdit.statusClient,
      };

      // Préparer FormData pour envoyer les mises à jour
      const formData = new FormData();
      formData.append('numeroAffaire', updatedAffaire.numeroAffaire);
      formData.append('natureAffaire', updatedAffaire.natureAffaire);
      formData.append('category', updatedAffaire.category);
      formData.append('degre', updatedAffaire.degre);
      formData.append('phase', updatedAffaire.phase || '');
      formData.append('statusClient', updatedAffaire.statusClient || '');

      // Gérer les champs de date avec validation
      if (dateDemande) {
        formData.append('dateDemande', new Date(dateDemande).toISOString());
      } else {
        formData.append('dateDemande', this.affaireToEdit.dateDemande ? new Date(this.affaireToEdit.dateDemande).toISOString() : '');
      }

      if (dateInformation) {
        formData.append('dateInformation', new Date(dateInformation).toISOString());
      } else {
        formData.append('dateInformation', this.affaireToEdit.dateInformation ? new Date(this.affaireToEdit.dateInformation).toISOString() : '');
      }

      if (dateConvocation) {
        formData.append('dateConvocation', new Date(dateConvocation).toISOString());
      } else {
        formData.append('dateConvocation', this.affaireToEdit.dateConvocation ? new Date(this.affaireToEdit.dateConvocation).toISOString() : '');
      }

      // Ajouter le fichier s'il est sélectionné
      if (this.selectedFiles) {
        formData.append('file', this.selectedFiles);
      }

      // Appeler le service pour mettre à jour l'affaire
      this.affaireService.updateAffaire(this.affaireToEdit._id, formData).subscribe({
        next: () => {
          // Mettre à jour le tableau local des affaires
          const index = this.affaires.findIndex((aff) => aff._id === updatedAffaire._id);
          if (index !== -1) {
            this.affaires[index] = { ...this.affaires[index], ...updatedAffaire }; // Fusionner les données mises à jour
          }

          // Fermer le modal et afficher un message de succès
          this.modal.hide();
          this.toastr.success('Affaire mise à jour avec succès');
        },
        error: (err) => {
          console.error(err);
          this.toastr.error(this.translateService.instant('AFFAIRES.ERRORS.UPDATE_FAILED'));
        },
      });
    } else {
      this.toastr.error('Veuillez remplir tous les champs requis.');
    }
  }

  // Méthode pour ajouter une nouvelle affaire
  addNewAffaire() {
    if (this.affaireForm.valid && this.selectedFolder) {
      const { numeroAffaire, natureAffaire, category, degre, phase, opposite, statusClient, dateDemande, dateConvocation, dateInformation } = this.affaireForm.value;

      const formData = new FormData();
      formData.append('numeroAffaire', numeroAffaire);
      formData.append('natureAffaire', natureAffaire);
      formData.append('category', category);
      formData.append('degre', degre);
      formData.append('phase', phase || '');
      formData.append('opposite', opposite);

      if (statusClient) {
        formData.append('statusClient', statusClient);
      }

      if (dateDemande) {
        formData.append('dateDemande', new Date(dateDemande).toISOString());
      }

      if (dateConvocation) {
        formData.append('dateConvocation', new Date(dateConvocation).toISOString());
      }

      if (dateInformation) {
        formData.append('dateInformation', new Date(dateInformation).toISOString());
      }

      if (this.selectedFiles) {
        formData.append('file', this.selectedFiles);
      }

      this.affaireService.addAffaire(formData, this.selectedFolder._id).subscribe({
        next: (newAffaire) => {
          this.affaires.push(newAffaire.data);
          this.updatePagination(); // Update pagination after adding
          this.modal.hide();
          this.resetAffaireForm();
          this.toastr.success('Affaire ajoutée avec succès'); // Message de succès
        },
        error: (err) => {
          this.toastr.error(this.translateService.instant('AFFAIRES.ERRORS.ADD_FAILED')); // Message d'erreur
          console.error(err);
        }
      });
    } else {
      // Afficher des messages d'avertissement pour les champs invalides
      Object.keys(this.affaireForm.controls).forEach(key => {
        const control = this.affaireForm.get(key);
        if (control instanceof FormGroup) {
          Object.keys(control.controls).forEach(subKey => {
            const subControl = control.get(subKey);
            if (subControl?.invalid) {
              this.toastr.warning(`Le champ ${subKey} est requis.`); // Message personnalisé pour chaque champ
            }
          });
        } else if (control?.invalid) {
          this.toastr.warning(`Le champ ${key} est requis.`);
        }
      });
    }
  }

  // Méthode pour récupérer les affaires par ID de dossier
  getAffairesByDossierId(dossierId: number) {
    if (!dossierId) {
      console.error('Erreur: ID de dossier non défini');
      this.loadingError = 'ID de dossier invalide';
      this.affaires = [];
      return;
    }
    
    this.isLoading = true;
    this.loadingError = '';
    
    this.affaireService.fetchAffaires(dossierId).subscribe({
      next: (affaires: any) => {
        if (affaires && affaires.data) {
          this.affaires = affaires.data;
          console.log('Affaires chargées avec succès:', this.affaires.length);
          this.updatePagination(); // Update pagination after loading
        } else {
          console.warn('Format de réponse inattendu:', affaires);
          this.affaires = [];
          this.loadingError = 'Format de données incorrect';
          this.updatePagination(); // Update pagination even for empty results
        }
        this.isLoading = false;
      },
      error: (err) => {
        this.affaires = [];
        this.isLoading = false;
        console.error('Erreur lors du chargement des affaires:', err);
        
        // Messages d'erreur plus descriptifs selon le code HTTP
        if (err.status === 404) {
          this.loadingError = 'Aucune affaire trouvée pour ce dossier';
        } else if (err.status === 403) {
          this.loadingError = 'Vous n\'avez pas les droits pour accéder à ces affaires';
        } else if (err.status === 0) {
          this.loadingError = 'Erreur de connexion au serveur';
        } else {
          this.loadingError = `Erreur lors du chargement des affaires: ${err.message || err.statusText || 'Erreur inconnue'}`;
        }
      }
    });
  }

  // Méthode pour générer une facture
  generateFacture(affaireId: any) {
    this.affaireService.generateFacture(affaireId).subscribe({
      next: (response: Blob) => {
        const blob = new Blob([response], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `facture-${affaireId}.pdf`;
        a.click();

        window.open(url);

        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Error generating PDF:', err);
        this.toastr.error('Erreur lors de la génération de la facture');
      }
    });
  }

  // Méthode pour afficher le libellé localisé de natureAffaire dans le tableau
  getNatureAffaireLabel(affaire: any): string {
    const category = affaire.category;
    const degree = affaire.degre;
    const phase = affaire.phase;
    const nature = affaire.natureAffaire;
    let options: { value: string; labelKey: string }[] = [];

    if (category === 'civil' && this.categoryMap[category][degree]) {
      options = this.categoryMap[category][degree];
    } else if (category === 'pénale' && this.categoryMap[category][degree]?.[phase]) {
      options = this.categoryMap[category][degree][phase];
    } else if (['commercial', 'immobilière', 'militaire'].includes(category)) {
      options = this.categoryMap[category]['any'][''] || [];
    } else if (category === 'administrative' && this.categoryMap[category]['any'][phase]) {
      options = this.categoryMap[category]['any'][phase];
    }

    const found = options.find(o => o.value === nature);
    const label = found ? this.translateService.instant(found.labelKey) : nature;
    return label.charAt(0).toUpperCase() + label.slice(1);
  }
}
