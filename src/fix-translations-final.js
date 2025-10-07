// =================================================================
// SCRIPT DE CORRECTION FINALE DES TRADUCTIONS
// Exécuter dans la console du navigateur (F12)
// =================================================================

console.log('🔧 === CORRECTION FINALE DES TRADUCTIONS ===');

// Étape 1: Nettoyage complet du cache
function clearAllCaches() {
    console.log('🧹 Nettoyage du cache...');
    
    // Nettoyer localStorage
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (
            key.includes('translate') || 
            key.includes('language') || 
            key.includes('i18n') ||
            key.includes('ngx')
        )) {
            keysToRemove.push(key);
        }
    }
    
    keysToRemove.forEach(key => {
        localStorage.removeItem(key);
        console.log(`   ❌ Supprimé: ${key}`);
    });
    
    // Nettoyer sessionStorage
    sessionStorage.clear();
    
    // Définir la langue française
    localStorage.setItem('language', 'fr');
    document.documentElement.lang = 'fr';
    document.documentElement.dir = 'ltr';
    
    console.log('✅ Cache nettoyé - Langue définie sur FR');
}

// Étape 2: Forcer le rechargement via Angular
async function forceAngularReload() {
    console.log('🔄 Rechargement via Angular...');
    
    try {
        // Essayer avec Angular DevKit
        if (typeof ng !== 'undefined') {
            const appRoot = document.querySelector('app-root');
            if (appRoot) {
                const component = ng.getComponent(appRoot);
                if (component && component.translateService) {
                    console.log('   📡 Service de traduction trouvé');
                    
                    // Recharger toutes les langues
                    const languages = ['fr', 'ar', 'en'];
                    for (const lang of languages) {
                        await new Promise((resolve) => {
                            component.translateService.reloadLang(lang).subscribe({
                                next: () => {
                                    console.log(`   ✅ ${lang.toUpperCase()} rechargé`);
                                    resolve();
                                },
                                error: (err) => {
                                    console.warn(`   ⚠️ Erreur ${lang}:`, err);
                                    resolve();
                                }
                            });
                        });
                    }
                    
                    // Définir le français comme langue active
                    component.translateService.use('fr');
                    console.log('   🎯 Langue française activée');
                    
                    return true;
                }
            }
        }
        
        return false;
    } catch (error) {
        console.error('   ❌ Erreur lors du rechargement Angular:', error);
        return false;
    }
}

// Étape 3: Test des traductions dans l'interface
function testUITranslations() {
    console.log('🎯 Test des traductions dans l\'interface...');
    
    // Chercher les éléments avec les clés problématiques
    const elements = document.querySelectorAll('[ng-reflect-translate*="AFFAIRES"]');
    console.log(`   📍 ${elements.length} éléments trouvés avec AFFAIRES`);
    
    // Vérifier si les traductions sont appliquées
    let translatedCount = 0;
    let untranslatedCount = 0;
    
    elements.forEach((element, index) => {
        const text = element.textContent.trim();
        if (text.startsWith('AFFAIRES.')) {
            console.log(`   ❌ Non traduit [${index}]: "${text}"`);
            untranslatedCount++;
        } else {
            console.log(`   ✅ Traduit [${index}]: "${text}"`);
            translatedCount++;
        }
    });
    
    console.log(`   📊 Résultat: ${translatedCount} traduits, ${untranslatedCount} non traduits`);
    
    return untranslatedCount === 0;
}

// Étape 4: Rechargement forcé de la page si nécessaire
function forcePageReload() {
    console.log('🔄 Rechargement forcé de la page...');
    console.log('   ⏳ Rechargement dans 2 secondes...');
    
    setTimeout(() => {
        window.location.reload(true);
    }, 2000);
}

// PROCESSUS PRINCIPAL DE CORRECTION
async function runFullTranslationFix() {
    console.log('🚀 === DÉBUT DE LA CORRECTION ===');
    
    // Étape 1: Nettoyage
    clearAllCaches();
    
    // Étape 2: Rechargement Angular
    const angularReloadSuccess = await forceAngularReload();
    
    // Attendre que l'interface se mette à jour
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Étape 3: Test de l'interface
    const uiTranslationsOK = testUITranslations();
    
    if (!uiTranslationsOK) {
        console.log('⚠️ Traductions UI non mises à jour - Rechargement de la page');
        forcePageReload();
        return;
    }
    
    console.log('🎉 === CORRECTION TERMINÉE AVEC SUCCÈS ===');
    console.log('✅ Toutes les traductions fonctionnent correctement !');
}

// FONCTIONS UTILITAIRES DISPONIBLES
window.translationFix = {
    runFull: runFullTranslationFix,
    clearCache: clearAllCaches,
    testUI: testUITranslations,
    forceReload: forcePageReload
};

// EXÉCUTION AUTOMATIQUE
console.log('🛠️ Outils de correction disponibles:');
console.log('  - translationFix.runFull() : Correction complète');
console.log('  - translationFix.clearCache() : Nettoyer le cache');
console.log('  - translationFix.testUI() : Tester l\'interface');
console.log('  - translationFix.forceReload() : Recharger la page');
console.log('');
console.log('🔥 Lancement automatique dans 3 secondes...');

setTimeout(() => {
    runFullTranslationFix();
}, 3000); 