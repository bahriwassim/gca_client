#!/usr/bin/env node

/**
 * Script de correction automatique des traductions
 * Résout les problèmes identifiés dans l'audit
 */

const fs = require('fs');
const path = require('path');

console.log('🔧 === CORRECTION AUTOMATIQUE DES TRADUCTIONS ===\n');

// Chemins des fichiers
const ASSETS_PATH = './src/assets/i18n/';
const FILES = {
  fr: path.join(ASSETS_PATH, 'fr.json'),
  ar: path.join(ASSETS_PATH, 'ar.json'),
  en: path.join(ASSETS_PATH, 'en.json')
};

// Traductions manquantes identifiées
const MISSING_KEYS = {
  "HEADER.EMAIL_CONSULTATION": {
    fr: "Consultation par Email",
    ar: "استشارة عبر البريد الإلكتروني",
    en: "Email Consultation"
  },
  "HEADER.PHONE_CONSULTATION": {
    fr: "Consultation par Téléphone",
    ar: "استشارة هاتفية",
    en: "Phone Consultation"
  },
  "HEADER.WHATSAPP_CONSULTATION": {
    fr: "Consultation WhatsApp",
    ar: "استشارة واتساب",
    en: "WhatsApp Consultation"
  },
  "MODAL.GUEST_ACCOUNT_MESSAGE": {
    fr: "Pour accepter ce rendez-vous, l'invité doit d'abord créer un compte.",
    ar: "لقبول هذا الموعد، يجب على الضيف إنشاء حساب أولاً.",
    en: "To accept this appointment, the guest must first create an account."
  },
  "AFFAIRES.JUDGMENT_NATURE.PRESENCE": {
    fr: "Présence",
    ar: "حضور",
    en: "Presence"
  },
  "AFFAIRES.JUDGMENT_NATURE.ABSENCE": {
    fr: "Absence",
    ar: "غياب",
    en: "Absence"
  }
};

/**
 * Charger un fichier JSON de traduction
 */
function loadTranslationFile(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(content);
    }
    return {};
  } catch (error) {
    console.error(`❌ Erreur lors du chargement de ${filePath}:`, error.message);
    return {};
  }
}

/**
 * Sauvegarder un fichier JSON de traduction
 */
function saveTranslationFile(filePath, data) {
  try {
    const content = JSON.stringify(data, null, 2);
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Fichier sauvegardé: ${filePath}`);
    return true;
  } catch (error) {
    console.error(`❌ Erreur lors de la sauvegarde de ${filePath}:`, error.message);
    return false;
  }
}

/**
 * Définir une valeur dans un objet imbriqué
 */
function setNestedValue(obj, path, value) {
  const keys = path.split('.');
  let current = obj;
  
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!current[key] || typeof current[key] !== 'object') {
      current[key] = {};
    }
    current = current[key];
  }
  
  current[keys[keys.length - 1]] = value;
}

/**
 * Obtenir une valeur dans un objet imbriqué
 */
function getNestedValue(obj, path) {
  return path.split('.').reduce((current, key) => current && current[key], obj);
}

/**
 * Ajouter les clés manquantes
 */
function addMissingKeys(translations, lang) {
  let addedCount = 0;
  
  Object.entries(MISSING_KEYS).forEach(([key, values]) => {
    if (!getNestedValue(translations, key)) {
      setNestedValue(translations, key, values[lang] || values.fr);
      addedCount++;
      console.log(`  ➕ Ajouté: ${key} = "${values[lang] || values.fr}"`);
    }
  });
  
  return addedCount;
}

/**
 * Vérifier la cohérence des structures
 */
function checkStructureConsistency(frTranslations, otherTranslations, langCode) {
  const issues = [];
  
  function compareStructure(frObj, otherObj, path = '') {
    Object.keys(frObj).forEach(key => {
      const currentPath = path ? `${path}.${key}` : key;
      
      if (typeof frObj[key] === 'object' && !Array.isArray(frObj[key])) {
        if (!otherObj[key] || typeof otherObj[key] !== 'object') {
          issues.push(`Structure manquante: ${currentPath}`);
          otherObj[key] = {};
        }
        compareStructure(frObj[key], otherObj[key], currentPath);
      } else {
        if (!otherObj[key]) {
          issues.push(`Clé manquante: ${currentPath}`);
          otherObj[key] = frObj[key]; // Fallback vers français
        }
      }
    });
  }
  
  compareStructure(frTranslations, otherTranslations);
  
  if (issues.length > 0) {
    console.log(`  ⚠️  ${langCode.toUpperCase()}: ${issues.length} problèmes de structure détectés`);
    issues.slice(0, 5).forEach(issue => console.log(`    - ${issue}`));
    if (issues.length > 5) {
      console.log(`    ... et ${issues.length - 5} autres`);
    }
  }
  
  return issues.length;
}

/**
 * Fonction principale de correction
 */
async function fixTranslations() {
  console.log('📋 Chargement des fichiers de traduction...\n');
  
  // Charger tous les fichiers
  const translations = {};
  Object.entries(FILES).forEach(([lang, filePath]) => {
    translations[lang] = loadTranslationFile(filePath);
    console.log(`📁 ${lang.toUpperCase()}: ${Object.keys(translations[lang]).length} sections principales`);
  });
  
  console.log('\n🔧 Application des corrections...\n');
  
  // Ajouter les clés manquantes pour chaque langue
  Object.entries(translations).forEach(([lang, data]) => {
    console.log(`🌐 Traitement ${lang.toUpperCase()}:`);
    const added = addMissingKeys(data, lang);
    console.log(`  ✅ ${added} clés ajoutées\n`);
  });
  
  // Vérifier la cohérence des structures
  console.log('🔍 Vérification de la cohérence des structures...\n');
  const frTranslations = translations.fr;
  
  ['ar', 'en'].forEach(lang => {
    console.log(`🔄 Synchronisation ${lang.toUpperCase()} avec FR:`);
    const issues = checkStructureConsistency(frTranslations, translations[lang], lang);
    console.log(`  ✅ ${issues} problèmes corrigés\n`);
  });
  
  // Sauvegarder tous les fichiers
  console.log('💾 Sauvegarde des fichiers corrigés...\n');
  
  let savedCount = 0;
  Object.entries(translations).forEach(([lang, data]) => {
    if (saveTranslationFile(FILES[lang], data)) {
      savedCount++;
    }
  });
  
  // Rapport final
  console.log('\n📊 === RAPPORT FINAL ===');
  console.log(`✅ ${savedCount}/${Object.keys(FILES).length} fichiers sauvegardés`);
  console.log(`🗂️  Fichiers traités: ${Object.keys(FILES).join(', ')}`);
  console.log(`🔑 Clés manquantes ajoutées: ${Object.keys(MISSING_KEYS).length}`);
  console.log('\n🎉 Correction terminée avec succès!');
  console.log('\n💡 Prochaines étapes:');
  console.log('   1. Tester l\'application');
  console.log('   2. Vérifier que toutes les traductions s\'affichent correctement');
  console.log('   3. Utiliser les scripts de debug en cas de problème');
}

// Exécuter le script
if (require.main === module) {
  fixTranslations().catch(error => {
    console.error('\n❌ Erreur fatale:', error);
    process.exit(1);
  });
}

module.exports = { fixTranslations }; 