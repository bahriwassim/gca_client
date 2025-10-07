// ==========================================
// DIAGNOSTIC COMPLET DES TRADUCTIONS
// Copier dans la console F12 pour diagnostiquer
// ==========================================

console.log('🔍 === DIAGNOSTIC COMPLET DES TRADUCTIONS ===');

// Test 1: Vérifier si les fichiers de traduction sont accessibles
async function testTranslationFiles() {
    console.log('📁 Test 1: Vérification des fichiers de traduction...');
    
    const files = ['fr.json', 'ar.json', 'en.json'];
    const results = {};
    
    for (const file of files) {
        try {
            const response = await fetch(`./assets/i18n/${file}`);
            if (response.ok) {
                const data = await response.json();
                results[file] = {
                    status: '✅ OK',
                    size: JSON.stringify(data).length,
                    hasAffaires: data.AFFAIRES ? '✅ Présent' : '❌ Manquant'
                };
                console.log(`✅ ${file}: ${results[file].size} caractères, AFFAIRES: ${results[file].hasAffaires}`);
            } else {
                results[file] = { status: '❌ Erreur HTTP', error: response.status };
                console.log(`❌ ${file}: Erreur ${response.status}`);
            }
        } catch (error) {
            results[file] = { status: '❌ Erreur réseau', error: error.message };
            console.log(`❌ ${file}: ${error.message}`);
        }
    }
    
    return results;
}

// Test 2: Vérifier l'état du service Angular Translate
function testAngularTranslateService() {
    console.log('🔧 Test 2: Vérification du service Angular Translate...');
    
    try {
        // Essayer d'accéder au service via Angular DevTools
        const appRoot = document.querySelector('app-root');
        if (!appRoot) {
            console.log('❌ app-root non trouvé');
            return false;
        }
        
        // Essayer différentes méthodes pour accéder au composant
        let component = null;
        
        if (typeof ng !== 'undefined') {
            component = ng.getComponent(appRoot);
        }
        
        if (component && component.translate) {
            console.log('✅ Service Translate trouvé');
            console.log('📍 Langue courante:', component.translate.currentLang);
            console.log('📍 Langue par défaut:', component.translate.defaultLang);
            console.log('📍 Langues disponibles:', component.translate.langs);
            
            // Tester une traduction simple
            const testTranslation = component.translate.instant('AFFAIRES.TITLE');
            console.log('🧪 Test traduction AFFAIRES.TITLE:', testTranslation);
            
            if (testTranslation === 'AFFAIRES.TITLE') {
                console.log('❌ Traduction non chargée !');
                return false;
            } else {
                console.log('✅ Traduction fonctionne !');
                return true;
            }
        } else {
            console.log('❌ Service Translate non accessible');
            return false;
        }
    } catch (error) {
        console.log('❌ Erreur:', error.message);
        return false;
    }
}

// Test 3: Forcer le rechargement du service
async function forceReloadTranslations() {
    console.log('🔄 Test 3: Forçage du rechargement...');
    
    try {
        const appRoot = document.querySelector('app-root');
        if (appRoot && typeof ng !== 'undefined') {
            const component = ng.getComponent(appRoot);
            if (component && component.translate) {
                console.log('🔄 Rechargement en cours...');
                
                // Réinitialiser complètement
                component.translate.setDefaultLang('fr');
                
                // Recharger le français
                await new Promise((resolve, reject) => {
                    component.translate.reloadLang('fr').subscribe({
                        next: (translations) => {
                            console.log('✅ Rechargement FR réussi');
                            console.log('📋 Nombre de clés chargées:', Object.keys(translations).length);
                            resolve(translations);
                        },
                        error: (error) => {
                            console.log('❌ Échec rechargement FR:', error);
                            reject(error);
                        }
                    });
                });
                
                // Forcer l'utilisation du français
                component.translate.use('fr');
                localStorage.setItem('language', 'fr');
                
                console.log('🎯 Test final...');
                const finalTest = component.translate.instant('AFFAIRES.TITLE');
                console.log('🧪 AFFAIRES.TITLE =', finalTest);
                
                return finalTest !== 'AFFAIRES.TITLE';
            }
        }
        return false;
    } catch (error) {
        console.log('❌ Erreur rechargement:', error);
        return false;
    }
}

// Solution de contournement immédiate
function applyImmediateFix() {
    console.log('⚡ Application de la solution immédiate...');
    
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
        'AFFAIRES.EDIT': 'Modifier',
        'AFFAIRES.DELETE': 'Supprimer',
        'AFFAIRES.INVOICE': 'Générer facture',
        'AFFAIRES.PREVIOUS': 'Précédent',
        'AFFAIRES.NEXT': 'Suivant',
        'AFFAIRES.CIVIL_NATURES.JUDICIAL_SETTLEMENT': 'Règlement judiciaire',
        'AFFAIRES.CIVIL_NATURES.CIVIL_APPEAL': 'Appel civil',
        'AFFAIRES.COMMERCIAL_NATURES.COMMERCIAL': 'Commercial'
    };
    
    let fixedCount = 0;
    
    // Méthode 1: Texte direct
    document.querySelectorAll('*').forEach(element => {
        if (element.children.length === 0) {
            const text = element.textContent?.trim();
            if (text && TRANSLATIONS[text]) {
                element.textContent = TRANSLATIONS[text];
                fixedCount++;
            }
        }
    });
    
    // Méthode 2: Attributs Angular
    document.querySelectorAll('[ng-reflect-translate]').forEach(element => {
        const key = element.getAttribute('ng-reflect-translate');
        if (key && TRANSLATIONS[key]) {
            element.textContent = TRANSLATIONS[key];
            fixedCount++;
        }
    });
    
    console.log(`✅ ${fixedCount} éléments corrigés immédiatement`);
    return fixedCount;
}

// Processus de diagnostic complet
async function runCompleteDiagnostic() {
    console.log('🚀 === DÉMARRAGE DU DIAGNOSTIC ===');
    
    // Étape 1: Test des fichiers
    const fileResults = await testTranslationFiles();
    
    // Étape 2: Test du service Angular
    const serviceWorks = testAngularTranslateService();
    
    // Étape 3: Tentative de rechargement
    let reloadWorks = false;
    if (!serviceWorks) {
        reloadWorks = await forceReloadTranslations();
    }
    
    // Étape 4: Solution immédiate si nécessaire
    if (!serviceWorks && !reloadWorks) {
        console.log('⚠️ Service Angular défaillant - application de la solution d\'urgence');
        applyImmediateFix();
        
        // Surveillance continue
        setInterval(applyImmediateFix, 3000);
        console.log('👀 Surveillance continue activée (toutes les 3 secondes)');
    }
    
    // Résumé
    console.log('📊 === RÉSUMÉ DU DIAGNOSTIC ===');
    console.log('📁 Fichiers de traduction:', Object.keys(fileResults).map(f => `${f}: ${fileResults[f].status}`).join(', '));
    console.log('🔧 Service Angular:', serviceWorks ? '✅ Fonctionne' : '❌ Défaillant');
    console.log('🔄 Rechargement:', reloadWorks ? '✅ Réussi' : '❌ Échoué');
    
    if (serviceWorks || reloadWorks) {
        console.log('🎉 === PROBLÈME RÉSOLU ===');
    } else {
        console.log('⚡ === SOLUTION D\'URGENCE APPLIQUÉE ===');
    }
}

// Fonctions utilitaires globales
window.translationDiagnostic = {
    run: runCompleteDiagnostic,
    testFiles: testTranslationFiles,
    testService: testAngularTranslateService,
    forceReload: forceReloadTranslations,
    fix: applyImmediateFix,
    clear: () => {
        localStorage.clear();
        localStorage.setItem('language', 'fr');
        location.reload();
    }
};

console.log('🛠️ Commandes disponibles:');
console.log('  translationDiagnostic.run() - Diagnostic complet');
console.log('  translationDiagnostic.fix() - Correction immédiate');
console.log('  translationDiagnostic.clear() - Vider cache et recharger');
console.log('');
console.log('🔥 LANCEMENT AUTOMATIQUE DANS 2 SECONDES...');

// Lancement automatique
setTimeout(runCompleteDiagnostic, 2000); 