// Script de debug pour les traductions
// À exécuter dans la console du navigateur (F12)

console.log('=== DIAGNOSTIC DES TRADUCTIONS ===');

// 1. Vérifier l'état actuel
function checkTranslationStatus() {
  console.log('1. État actuel des traductions:');
  console.log('   - Langue dans localStorage:', localStorage.getItem('language'));
  console.log('   - Langue dans sessionStorage:', sessionStorage.getItem('language'));
  console.log('   - Langue du document:', document.documentElement.lang);
  
  // Vérifier si Angular est chargé
  if (typeof ng !== 'undefined') {
    console.log('   - Angular détecté: OUI');
    
    // Essayer d'obtenir le service de traductions
    const app = document.querySelector('app-root');
    if (app) {
      try {
        const component = ng.getComponent(app);
        if (component && component.translate) {
          console.log('   - Service de traductions trouvé: OUI');
          console.log('   - Langue actuelle du service:', component.translate.currentLang);
          console.log('   - Langues disponibles:', component.translate.getLangs());
        } else {
          console.log('   - Service de traductions trouvé: NON');
        }
      } catch (e) {
        console.log('   - Erreur lors de l\'accès au composant:', e);
      }
    }
  } else {
    console.log('   - Angular détecté: NON');
  }
}

// 2. Tester une traduction spécifique
function testTranslation(key = 'AFFAIRES.TITLE') {
  console.log(`2. Test de traduction pour la clé: ${key}`);
  
  // Test direct avec le DOM
  const elements = document.querySelectorAll(`[ng-reflect-translate="${key}"]`);
  console.log(`   - Éléments trouvés avec cette clé: ${elements.length}`);
  
  elements.forEach((el, index) => {
    console.log(`   - Élément ${index + 1}: "${el.textContent.trim()}"`);
  });
}

// 3. Forcer le rechargement des traductions
function forceReloadTranslations() {
  console.log('3. Forçage du rechargement des traductions...');
  
  // Nettoyer le cache
  localStorage.clear();
  sessionStorage.clear();
  
  // Définir la langue française
  localStorage.setItem('language', 'fr');
  
  // Tenter de recharger via Angular
  if (typeof ng !== 'undefined') {
    const app = document.querySelector('app-root');
    if (app) {
      try {
        const component = ng.getComponent(app);
        if (component && component.translate) {
          component.translate.reloadLang('fr').subscribe({
            next: () => {
              component.translate.use('fr');
              console.log('   - Traductions rechargées avec succès');
              setTimeout(() => {
                checkTranslationStatus();
                testTranslation();
              }, 500);
            },
            error: (err) => {
              console.error('   - Erreur lors du rechargement:', err);
              console.log('   - Rechargement de la page...');
              location.reload();
            }
          });
          return;
        }
      } catch (e) {
        console.error('   - Erreur:', e);
      }
    }
  }
  
  // Fallback: recharger la page
  console.log('   - Rechargement de la page...');
  location.reload();
}

// 4. Vérifier le contenu des fichiers de traductions
async function checkTranslationFiles() {
  console.log('4. Vérification des fichiers de traductions...');
  
  const languages = ['fr', 'ar', 'en'];
  
  for (const lang of languages) {
    try {
      const response = await fetch(`./assets/i18n/${lang}.json`);
      if (response.ok) {
        const data = await response.json();
        console.log(`   - ${lang.toUpperCase()}: ✅ Chargé (${Object.keys(data).length} sections principales)`);
        
        if (data.AFFAIRES) {
          console.log(`     * Section AFFAIRES: ✅ (${Object.keys(data.AFFAIRES).length} clés)`);
          if (data.AFFAIRES.TITLE) {
            console.log(`     * AFFAIRES.TITLE: "${data.AFFAIRES.TITLE}"`);
          }
        } else {
          console.log(`     * Section AFFAIRES: ❌ MANQUANTE`);
        }
      } else {
        console.log(`   - ${lang.toUpperCase()}: ❌ Erreur ${response.status}`);
      }
    } catch (error) {
      console.log(`   - ${lang.toUpperCase()}: ❌ Erreur de chargement:`, error);
    }
  }
}

// Exécution automatique du diagnostic
async function runFullDiagnostic() {
  console.log('Démarrage du diagnostic complet...\n');
  
  checkTranslationStatus();
  console.log('');
  
  testTranslation();
  console.log('');
  
  await checkTranslationFiles();
  console.log('');
  
  console.log('=== RÉSULTAT ===');
  console.log('Si les traductions ne fonctionnent pas, exécutez:');
  console.log('forceReloadTranslations()');
  console.log('');
}

// Exporter les fonctions pour utilisation manuelle
window.debugTranslations = {
  checkStatus: checkTranslationStatus,
  testTranslation: testTranslation,
  forceReload: forceReloadTranslations,
  checkFiles: checkTranslationFiles,
  runDiagnostic: runFullDiagnostic
};

// Lancer le diagnostic automatiquement
runFullDiagnostic();

console.log('Fonctions disponibles:');
console.log('- debugTranslations.checkStatus()');
console.log('- debugTranslations.testTranslation("AFFAIRES.TITLE")');
console.log('- debugTranslations.forceReload()');
console.log('- debugTranslations.checkFiles()');
console.log('- debugTranslations.runDiagnostic()'); 