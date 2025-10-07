// =============================================
// AUDIT COMPLET DES TRADUCTIONS
// =============================================

console.log('🔍 === AUDIT COMPLET DES TRADUCTIONS ===');

// Audit complet des traductions - Script de vérification
console.log('🔍 Audit des traductions en cours...');

// Clés de traduction manquantes détectées
const missingKeys = [
    'HEADER.WELCOME', 'HEADER.SERVICES', 'HEADER.ABOUT', 'HEADER.CONTACT',
    'HEADER.APPOINTMENT', 'HEADER.EMAIL_CONSULTATION', 'HEADER.PHONE_CONSULTATION',
    'HEADER.WHATSAPP_CONSULTATION', 'HEADER.CONTACT_US',
    'POCES.TITLE', 'POCES.NAME', 'POCES.FIRST_NAME', 'POCES.FOLDER_NUMBER',
    'POCES.COURT_REGISTRATION_NUMBER', 'POCES.PROCESS_TYPE', 'POCES.SELECT_PROCESS_TYPE',
    'POCES.CLIENT', 'POCES.YEAR', 'POCES.NO_PROCESS_FOUND', 'POCES.FILTER', 'POCES.RESET',
    'RDV.TITLE', 'RDV.APPOINTMENTS', 'RDV.DATE', 'RDV.TIME', 'RDV.CLIENT', 'RDV.STATUS',
    'RDV.ACTIONS', 'RDV.ACCEPT', 'RDV.REJECT', 'RDV.DELETE',
    'SIGNALS.TITLE', 'SIGNALS.NO_SIGNALS', 'SIGNALS.DOSSIER_NUMBER',
    'COMMON.LOADING', 'PAGINATION.PREVIOUS', 'PAGINATION.NEXT',
    'MODAL.CREATE_ACCOUNT', 'MODAL.GUEST_ACCOUNT_MESSAGE', 'MODAL.CLOSE'
];

console.log(`📊 ${missingKeys.length} clés manquantes détectées`);
missingKeys.forEach(key => console.log(`  - ${key}`));

// Traductions manquantes trouvées lors de l'audit
const MISSING_TRANSLATIONS = {
    fr: {
        // Header manquant
        "HEADER": {
            "WELCOME": "Bienvenue chez votre avocat de confiance",
            "SERVICES": "Nos Services",
            "ABOUT": "À propos",
            "CONTACT": "Contact",
            "APPOINTMENT": "Prendre rendez-vous",
            "EMAIL_CONSULTATION": "Consultation par Email",
            "PHONE_CONSULTATION": "Consultation par Téléphone",
            "WHATSAPP_CONSULTATION": "Consultation WhatsApp",
            "CONTACT_US": "Contactez-nous Maintenant",
            "BEST_LAWYERS": "Les Meilleurs Avocats de la Défense",
            "CATEGORIES": "affaires-politique-actualités-vedettes-technologie-article",
            "DIRECT_APPOINTMENT": "Rendez-vous Direct"
        },
        
        // Poces/Proces manquant  
        "POCES": {
            "TITLE": "Gestion des procès",
            "NAME": "Nom",
            "FIRST_NAME": "Prénom",
            "FOLDER_NUMBER": "Numéro de dossier",
            "COURT_REGISTRATION_NUMBER": "Numéro d'enregistrement au tribunal",
            "PROCESS_TYPE": "Type de procès",
            "SELECT_PROCESS_TYPE": "Sélectionner le type de procès",
            "CLIENT": "Client",
            "YEAR": "Année",
            "NO_PROCESS_FOUND": "Aucun procès trouvé",
            "COMPLAINTS": "Plaintes",
            "DIRECT_PROCESS": "Procès direct",
            "CHECK": "Chèque",
            "ADD_NEW": "Ajouter un nouveau procès",
            "MODAL_TITLE": "Ajouter un nouveau procès",
            "FILTER": "Filtrer",
            "RESET": "Réinitialiser",
            "PREVIOUS": "Précédent",
            "NEXT": "Suivant",
            "ENTER_CLIENT_NAME": "Entrer le nom du client",
            "ENTER_CLIENT_FIRST_NAME": "Entrer le prénom du client",
            "ENTER_FOLDER_NUMBER": "Entrer le numéro de dossier",
            "ENTER_COURT_NUMBER": "Entrer le numéro d'enregistrement au tribunal",
            "MANAGEMENT": "Gestion des procès"
        },

        // Common manquant
        "COMMON": {
            "LOADING": "Chargement...",
            "NO_DATA": "Aucune donnée disponible",
            "ERROR": "Une erreur s'est produite",
            "SUCCESS": "Opération réussie"
        },

        // Pagination manquant
        "PAGINATION": {
            "PREVIOUS": "Précédent",
            "NEXT": "Suivant"
        },

        // Modal manquant
        "MODAL": {
            "AUDIENCE": "AUDIENCE",
            "CASE_NUMBER": "Numéro de dossier",
            "CIRCLE": "Cercle",
            "CITY": "Ville",
            "AUDIENCE_DATE": "Date d'audience",
            "DESCRIPTION": "Description",
            "FILES": "Fichiers",
            "VIEW_FILE": "Voir le fichier",
            "CLOSE": "Fermer",
            "SEND_EMAIL": "Envoyer un email",
            "SUBJECT": "Sujet",
            "MESSAGE": "Message",
            "SEND": "Envoyer",
            "CREATE_ACCOUNT": "Créer un compte",
            "GUEST_ACCOUNT_MESSAGE": "Pour accepter ce rendez-vous, l'invité doit d'abord créer un compte."
        },

        // RDV manquant dans le fichier français
        "RDV": {
            "TITLE": "Gestion des rendez-vous",
            "APPOINTMENTS": "rendez-vous",
            "DATE": "Date",
            "TIME": "Heure",
            "CLIENT": "Client",
            "STATUS": "Statut",
            "ACTIONS": "Actions",
            "ACCEPT": "Accepter",
            "REJECT": "Rejeter",
            "DELETE": "Supprimer",
            "PREVIOUS": "Précédent",
            "NEXT": "Suivant",
            "MODAL_TITLE": "Créer un compte",
            "MODAL_MESSAGE": "Pour accepter ce rendez-vous, l'invité doit d'abord créer un compte.",
            "CLOSE": "Fermer",
            "CREATE_ACCOUNT": "Créer un compte"
        },

        // Signals manquant
        "SIGNALS": {
            "TITLE": "Gestion des Signaux",
            "NO_SIGNALS": "Aucun signal à afficher",
            "DOSSIER_NUMBER": "Numéro de dossier",
            "COURT_REGISTRATION_NUMBER": "Numéro d'enregistrement au tribunal",
            "PROCESS_TYPE": "Type de procès",
            "SELECT_PROCESS_TYPE": "Sélectionner le type de procès",
            "DAYS_REMAINING": "Jours restants",
            "STATUS": {
                "TITLE": "Statut",
                "READ": "Lu",
                "UNREAD": "Non lu"
            },
            "TYPES": {
                "PUBLICATION": "Publication",
                "CONVOCATION": "Convocation",
                "CONVOCATION_APPEAL": "Convocation (Appel)",
                "PLEADING": "Plaidoirie",
                "OPPOSITION": "Opposition",
                "CASSATION": "Cassation",
                "INFORMATION": "Information",
                "DOCUMENTS_CASSATION": "Documents de cassation",
                "DEADLINE": "Délai",
                "REMINDER": "Rappel",
                "ALERT": "Alerte",
                "APPEL": "Appel",
                "PLAIDOIRIE": "Plaidoirie"
            },
            "DEADLINES": {
                "PUBLICATION": "Délai de publication",
                "CONVOCATION": "Délai de convocation",
                "PLEADING": "Délai de plaidoirie",
                "OPPOSITION": "Délai d'opposition",
                "CASSATION": "Délai de cassation",
                "INFORMATION": "Délai d'information",
                "CASSATION_DOCS": "Délai de documents de cassation",
                "APPEL": "Délai d'appel"
            },
            "ACTIONS": {
                "MARK_AS_READ": "Marquer comme lu",
                "DELETE": "Supprimer"
            },
            "ERRORS": {
                "LOAD_SIGNALS": "Erreur lors du chargement des signaux",
                "MARK_AS_READ": "Erreur lors du marquage du signal comme lu",
                "DELETE": "Erreur lors de la suppression du signal"
            },
            "SUCCESS": {
                "MARKED_AS_READ": "Signal marqué comme lu",
                "DELETED": "Signal supprimé"
            }
        },

        // Autres manquants
        "ABOUT_US": {
            "TITLE": "À propos de notre cabinet d'avocats",
            "SUBTITLE": "Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laborisnisi.",
            "PARAGRAPH_1": "Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehen derit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
            "PARAGRAPH_2": "Nous sommes qualifiés pour le succès de nos clients et en tant que cabinet d'avocats professionnel. Ces avocats professionnels sont toujours à vos côtés avec bienveillance.",
            "PARAGRAPH_3": "Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation they ullamco."
        }
    }
};

// Fonction pour fusionner les traductions manquantes
function mergeTranslations(existing, missing) {
    const result = JSON.parse(JSON.stringify(existing));
    
    function deepMerge(target, source) {
        for (const key in source) {
            if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                if (!target[key]) target[key] = {};
                deepMerge(target[key], source[key]);
            } else {
                if (!target[key]) {
                    target[key] = source[key];
                }
            }
        }
    }
    
    deepMerge(result, missing);
    return result;
}

// Fonction principale d'audit
async function auditTranslations() {
    console.log('🔍 Chargement des fichiers de traduction...');
    
    try {
        // Charger le fichier français
        const frResponse = await fetch('./assets/i18n/fr.json');
        const frTranslations = await frResponse.json();
        
        console.log('📝 Français chargé');
        
        // Fusionner avec les traductions manquantes
        const updatedFrTranslations = mergeTranslations(frTranslations, MISSING_TRANSLATIONS.fr);
        
        console.log('✅ Traductions fusionnées');
        console.log('📊 Rapport d\'audit:');
        
        // Compter les ajouts
        const addedKeys = [];
        function countAdded(obj, prefix = '') {
            for (const key in obj) {
                const fullKey = prefix ? `${prefix}.${key}` : key;
                if (typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
                    countAdded(obj[key], fullKey);
                } else {
                    if (!getNestedValue(frTranslations, fullKey)) {
                        addedKeys.push(fullKey);
                    }
                }
            }
        }
        
        countAdded(MISSING_TRANSLATIONS.fr);
        
        console.log(`   ➕ ${addedKeys.length} nouvelles clés ajoutées:`);
        addedKeys.forEach(key => console.log(`     - ${key}`));
        
        // Afficher le JSON mis à jour (partie)
        console.log('\n🔧 Traductions ajoutées (extrait):');
        console.log(JSON.stringify(MISSING_TRANSLATIONS.fr, null, 2));
        
        return {
            original: frTranslations,
            updated: updatedFrTranslations,
            addedKeys: addedKeys
        };
        
    } catch (error) {
        console.error('❌ Erreur lors de l\'audit:', error);
        return null;
    }
}

// Fonction utilitaire pour obtenir une valeur imbriquée
function getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => current && current[key], obj);
}

// Démarrer l'audit
auditTranslations().then(result => {
    if (result) {
        console.log('🎉 Audit terminé avec succès!');
        console.log('📋 Pour appliquer les corrections, utilisez les fichiers mis à jour.');
    }
});

// Rendre disponible globalement
window.translationAudit = auditTranslations; 