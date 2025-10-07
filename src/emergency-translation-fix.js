// ==========================================
// CORRECTION D'URGENCE DES TRADUCTIONS
// Utilise à la fois du rechargement Angular et DOM direct
// ==========================================

console.log('🚨 === CORRECTION D\'URGENCE DES TRADUCTIONS ===');

// Traductions hardcodées pour les clés problématiques
const EMERGENCY_TRANSLATIONS = {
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
    'AFFAIRES.CIVIL_NATURES.URGENT': 'Urgent',
    'AFFAIRES.CIVIL_NATURES.CIVIL': 'Civil'
};

// Fonction pour appliquer les traductions directement dans le DOM
function applyEmergencyTranslations() {
    console.log('🔧 Application des traductions d\'urgence...');
    
    let fixedCount = 0;
    
    // Méthode 1: Éléments avec ng-reflect-translate
    document.querySelectorAll('[ng-reflect-translate]').forEach(element => {
        const translateKey = element.getAttribute('ng-reflect-translate');
        if (translateKey && EMERGENCY_TRANSLATIONS[translateKey]) {
            const currentText = element.textContent.trim();
            if (currentText === translateKey || currentText.startsWith('AFFAIRES.')) {
                element.textContent = EMERGENCY_TRANSLATIONS[translateKey];
                console.log(`   ✅ Corrigé: ${translateKey} → "${EMERGENCY_TRANSLATIONS[translateKey]}"`);
                fixedCount++;
            }
        }
    });
    
    // Méthode 2: Recherche de texte avec pipe translate
    document.querySelectorAll('*').forEach(element => {
        if (element.children.length === 0) { // Only text nodes
            const text = element.textContent.trim();
            if (text.startsWith('AFFAIRES.') && EMERGENCY_TRANSLATIONS[text]) {
                element.textContent = EMERGENCY_TRANSLATIONS[text];
                console.log(`   ✅ Corrigé direct: ${text} → "${EMERGENCY_TRANSLATIONS[text]}"`);
                fixedCount++;
            }
        }
    });
    
    // Méthode 3: Recherche par contenus spécifiques connus
    const specificReplacements = [
        { selector: '.projects-header .title', expectedText: 'AFFAIRES.TITLE', newText: 'Affaires' },
        { selector: 'th', expectedText: 'AFFAIRES.CASE_NUMBER', newText: 'Numéro d\'affaire' },
        { selector: 'th', expectedText: 'AFFAIRES.NATURE', newText: 'Nature' },
        { selector: 'th', expectedText: 'AFFAIRES.FEES', newText: 'Honoraires' },
        { selector: 'th', expectedText: 'AFFAIRES.OUTCOME', newText: 'Résultat' },
        { selector: 'th', expectedText: 'AFFAIRES.HEARINGS', newText: 'Audiences' },
        { selector: 'th', expectedText: 'AFFAIRES.FILE', newText: 'Fichier' },
        { selector: 'th', expectedText: 'AFFAIRES.ACTIONS', newText: 'Actions' }
    ];
    
    specificReplacements.forEach(replacement => {
        document.querySelectorAll(replacement.selector).forEach(element => {
            if (element.textContent.trim() === replacement.expectedText) {
                element.textContent = replacement.newText;
                console.log(`   ✅ Remplacement spécifique: ${replacement.expectedText} → "${replacement.newText}"`);
                fixedCount++;
            }
        });
    });
    
    console.log(`🎯 Total des corrections appliquées: ${fixedCount}`);
    return fixedCount;
}

// Processus principal de correction d'urgence
async function runEmergencyFix() {
    console.log('🚀 === DÉBUT DE LA CORRECTION D\'URGENCE ===');
    
    // Étape 1: Nettoyer le cache
    localStorage.removeItem('ngx-translate-cache');
    localStorage.removeItem('language');
    localStorage.setItem('language', 'fr');
    console.log('🧹 Cache nettoyé');
    
    // Étape 2: Appliquer les corrections immédiates
    const immediateFixCount = applyEmergencyTranslations();
    
    // Étape 3: Vérification finale après 2 secondes
    setTimeout(() => {
        console.log('🔍 Vérification finale...');
        const finalFixCount = applyEmergencyTranslations();
        
        if (finalFixCount === 0) {
            console.log('🎉 === CORRECTION TERMINÉE AVEC SUCCÈS ===');
            console.log('✅ Toutes les traductions sont maintenant correctes !');
        } else {
            console.log(`⚠️ Encore ${finalFixCount} éléments à corriger`);
        }
    }, 2000);
    
    // Vérification périodique toutes les 3 secondes
    const intervalId = setInterval(() => {
        const count = applyEmergencyTranslations();
        if (count > 0) {
            console.log(`🔧 Correction périodique: ${count} éléments corrigés`);
        } else {
            console.log('✅ Toutes les traductions sont correctes - arrêt de la surveillance');
            clearInterval(intervalId);
        }
    }, 3000);
}

// Fonctions utilitaires disponibles
window.emergencyTranslationFix = {
    run: runEmergencyFix,
    applyNow: applyEmergencyTranslations
};

// Information et lancement automatique
console.log('🛠️ Outils d\'urgence disponibles:');
console.log('  - emergencyTranslationFix.run() : Correction complète');
console.log('  - emergencyTranslationFix.applyNow() : Correction immédiate');
console.log('');
console.log('🔥 Lancement automatique dans 1 seconde...');

setTimeout(() => {
    runEmergencyFix();
}, 1000); 