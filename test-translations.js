// Script de test pour vérifier les traductions
const fs = require('fs');
const path = require('path');

console.log('🔍 Test des traductions...\n');

// Fonction pour lire un fichier JSON
function readJsonFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content);
  } catch (error) {
    console.error(`❌ Erreur lors de la lecture de ${filePath}:`, error.message);
    return null;
  }
}

// Fonction pour vérifier les clés manquantes
function checkMissingKeys(baseKeys, compareKeys, language) {
  const missing = [];
  for (const key of baseKeys) {
    if (!compareKeys.includes(key)) {
      missing.push(key);
    }
  }
  if (missing.length > 0) {
    console.log(`⚠️  Clés manquantes en ${language}:`, missing);
  }
  return missing;
}

// Fonction pour obtenir toutes les clés d'un objet
function getAllKeys(obj, prefix = '') {
  const keys = [];
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      if (typeof obj[key] === 'object' && obj[key] !== null) {
        keys.push(...getAllKeys(obj[key], fullKey));
      } else {
        keys.push(fullKey);
      }
    }
  }
  return keys;
}

// Chemins des fichiers de traduction
const frPath = path.join(__dirname, 'src/assets/i18n/fr.json');
const enPath = path.join(__dirname, 'src/assets/i18n/en.json');
const arPath = path.join(__dirname, 'src/assets/i18n/ar.json');

// Lire les fichiers
const frTranslations = readJsonFile(frPath);
const enTranslations = readJsonFile(enPath);
const arTranslations = readJsonFile(arPath);

if (!frTranslations || !enTranslations || !arTranslations) {
  console.error('❌ Impossible de lire les fichiers de traduction');
  process.exit(1);
}

console.log('✅ Fichiers de traduction chargés avec succès\n');

// Obtenir toutes les clés
const frKeys = getAllKeys(frTranslations);
const enKeys = getAllKeys(enTranslations);
const arKeys = getAllKeys(arTranslations);

console.log(`📊 Statistiques:`);
console.log(`   Français: ${frKeys.length} clés`);
console.log(`   Anglais: ${enKeys.length} clés`);
console.log(`   Arabe: ${arKeys.length} clés\n`);

// Vérifier les clés manquantes
console.log('🔍 Vérification des clés manquantes...\n');

const frMissingInEn = checkMissingKeys(frKeys, enKeys, 'anglais');
const frMissingInAr = checkMissingKeys(frKeys, arKeys, 'arabe');
const enMissingInFr = checkMissingKeys(enKeys, frKeys, 'français');
const enMissingInAr = checkMissingKeys(enKeys, arKeys, 'arabe');

// Vérifier les clés spécifiques importantes
const importantKeys = [
  'HONORAIRES.TITLE',
  'HONORAIRES.SEARCH_CLIENT',
  'HONORAIRES.CLIENT_IMAGE',
  'HONORAIRES.TOTAL',
  'HONORAIRES.AFFAIRE',
  'HONORAIRES.TOTAL_PAYE',
  'HONORAIRES.TRANCHE_PAYE',
  'HONORAIRES.MODIFIER',
  'HONORAIRES.ADD_TITLE',
  'HONORAIRES.SELECT_CLIENT',
  'HONORAIRES.SELECT_AFFAIRE',
  'HONORAIRES.TOTAL_AMOUNT',
  'HONORAIRES.ENTER_TOTAL',
  'HONORAIRES.AMOUNT_PAID',
  'HONORAIRES.PAYMENT_METHOD',
  'HONORAIRES.CHEQUE',
  'HONORAIRES.CASH',
  'HONORAIRES.CREDIT_CARD',
  'HONORAIRES.BANK_TRANSFER',
  'HONORAIRES.NATURE_TRANCHE',
  'HONORAIRES.ADVANCE',
  'HONORAIRES.FINAL_PAYMENT',
  'HONORAIRES.FEES',
  'HONORAIRES.ADD_PAYMENT',
  'HONORAIRES.PAYMENT_DETAILS',
  'HONORAIRES.AMOUNT',
  'HONORAIRES.METHOD',
  'HONORAIRES.NATURE',
  'CAISSE.TITLE',
  'CAISSE.STATISTICS.TITLE',
  'CAISSE.STATISTICS.DAILY',
  'CAISSE.STATISTICS.WEEKLY',
  'CAISSE.STATISTICS.MONTHLY',
  'CAISSE.STATISTICS.RECEIPTS',
  'CAISSE.STATISTICS.EXPENSES',
  'CAISSE.STATISTICS.TODAY_RECEIPTS',
  'CAISSE.STATISTICS.TOTAL',
  'CAISSE.RECEIPTS',
  'CAISSE.EXPENSES',
  'CAISSE.AMOUNT',
  'CAISSE.DESCRIPTION',
  'CAISSE.EDIT',
  'ADMIN.AFFAIRES.CLIENT_NAME',
  'ADMIN.AFFAIRES.ENTER_CLIENT_NAME',
  'ADMIN.AFFAIRES.FOLDER_NUMBER',
  'ADMIN.AFFAIRES.ENTER_FOLDER_NUMBER',
  'ADMIN.AFFAIRES.DEGREE',
  'ADMIN.AFFAIRES.ENTER_DEGREE',
  'ADMIN.AFFAIRES.NO_AFFAIRES_FOUND',
  'ADMIN.AFFAIRES.FOLDER',
  'ADMIN.AFFAIRES.CLIENT',
  'ADMIN.AFFAIRES.AFFAIRE',
  'ADMIN.AFFAIRES.OPPOSITE',
  'ADMIN.AFFAIRES.VIEW_HEARINGS',
  'ADMIN.AFFAIRES.NO_HEARINGS',
  'ADMIN.AFFAIRES.ADD_NEW',
  'ADMIN.AFFAIRES.CASE_NUMBER',
  'ADMIN.AFFAIRES.NATURE',
  'ADMIN.AFFAIRES.FEES',
  'ADMIN.AFFAIRES.OUTCOME',
  'ADMIN.AFFAIRES.HEARINGS',
  'ADMIN.AFFAIRES.FILE',
  'ADMIN.AFFAIRES.ACTIONS',
  'ADMIN.AFFAIRES.EDIT',
  'ADMIN.AFFAIRES.DELETE',
  'ADMIN.AFFAIRES.INVOICE',
  'ADMIN.AFFAIRES.PREVIOUS',
  'ADMIN.AFFAIRES.NEXT',
  'ADMIN.AFFAIRES.LOADING_CASES'
];

console.log('🔍 Vérification des clés importantes...\n');

const missingImportantKeys = [];
for (const key of importantKeys) {
  if (!frKeys.includes(key)) {
    missingImportantKeys.push(key);
  }
}

if (missingImportantKeys.length > 0) {
  console.log('❌ Clés importantes manquantes en français:', missingImportantKeys);
} else {
  console.log('✅ Toutes les clés importantes sont présentes en français');
}

// Vérifier les traductions vides
console.log('\n🔍 Vérification des traductions vides...\n');

function checkEmptyTranslations(translations, language) {
  const emptyKeys = [];
  for (const key of Object.keys(translations)) {
    if (translations[key] === '' || translations[key] === null || translations[key] === undefined) {
      emptyKeys.push(key);
    }
  }
  if (emptyKeys.length > 0) {
    console.log(`⚠️  Traductions vides en ${language}:`, emptyKeys);
  }
  return emptyKeys;
}

checkEmptyTranslations(frTranslations, 'français');
checkEmptyTranslations(enTranslations, 'anglais');
checkEmptyTranslations(arTranslations, 'arabe');

console.log('\n✅ Test des traductions terminé !'); 