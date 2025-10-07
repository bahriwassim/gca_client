// ===============================================
// CORRECTION IMMÉDIATE D'URGENCE - COPIER DANS LA CONSOLE F12
// ===============================================

console.log('🚨 CORRECTION IMMÉDIATE DES TRADUCTIONS');

const TRANSLATIONS = {
    'AFFAIRES.TITLE': 'Affaires',
    'AFFAIRES.ADD_NEW': 'Ajouter une nouvelle affaire',
    'AFFAIRES.CASE_NUMBER': 'Numéro d\'affaire',
    'AFFAIRES.NATURE': 'Nature',
    'AFFAIRES.FEES': 'Honoraires',
    'AFFAIRES.OUTCOME': 'Résultat',
    'AFFAIRES.HEARINGS': 'Audiences',
    'AFFAIRES.FILE': 'Fichier',
    'AFFAIRES.ACTIONS': 'Actions',
    'AFFAIRES.PREVIOUS': 'Précédent',
    'AFFAIRES.NEXT': 'Suivant',
    'AFFAIRES.CIVIL_NATURES.JUDICIAL_SETTLEMENT': 'Règlement judiciaire',
    'AFFAIRES.CIVIL_NATURES.CIVIL_APPEAL': 'Appel civil',
    'AFFAIRES.COMMERCIAL_NATURES.COMMERCIAL': 'Commercial'
};

// Nettoyer le cache
localStorage.clear();
localStorage.setItem('language', 'fr');

// Appliquer immédiatement
let fixedCount = 0;
document.querySelectorAll('*').forEach(element => {
    if (element.children.length === 0) {
        const text = element.textContent?.trim();
        if (text && TRANSLATIONS[text]) {
            element.textContent = TRANSLATIONS[text];
            console.log(`✅ ${text} → ${TRANSLATIONS[text]}`);
            fixedCount++;
        }
    }
});

// Correction des éléments avec attributs
document.querySelectorAll('[ng-reflect-translate]').forEach(element => {
    const key = element.getAttribute('ng-reflect-translate');
    if (key && TRANSLATIONS[key]) {
        element.textContent = TRANSLATIONS[key];
        fixedCount++;
    }
});

console.log(`🎯 ${fixedCount} corrections appliquées !`);

// Surveillance continue
setInterval(() => {
    document.querySelectorAll('*').forEach(element => {
        if (element.children.length === 0) {
            const text = element.textContent?.trim();
            if (text && TRANSLATIONS[text]) {
                element.textContent = TRANSLATIONS[text];
            }
        }
    });
}, 2000);

console.log('✅ Traductions corrigées ! Surveillance active.'); 