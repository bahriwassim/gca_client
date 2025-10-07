// Script de test pour la page honoraire
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function testHonoraireAPI() {
  console.log('🧪 Test de l\'API Honoraire...\n');

  try {
    // Test 1: Vérifier que le serveur répond
    console.log('1️⃣ Test de connexion au serveur...');
    const healthCheck = await axios.get(`${BASE_URL}/user`);
    console.log('✅ Serveur accessible\n');

    // Test 2: Vérifier les routes de crédit
    console.log('2️⃣ Test des routes de crédit...');
    
    // Test GET /credit (tous les crédits)
    try {
      const allCredits = await axios.get(`${BASE_URL}/credit`);
      console.log('✅ Route GET /credit fonctionnelle');
      console.log(`   Nombre de crédits: ${allCredits.data.length || 0}`);
    } catch (error) {
      console.log('⚠️ Route GET /credit:', error.response?.status || error.message);
    }

    // Test GET /credit/avocat/:id
    try {
      const avocatCredits = await axios.get(`${BASE_URL}/credit/avocat/test-id`);
      console.log('✅ Route GET /credit/avocat/:id fonctionnelle');
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('✅ Route GET /credit/avocat/:id fonctionnelle (404 attendu pour test-id)');
      } else {
        console.log('❌ Route GET /credit/avocat/:id:', error.response?.status || error.message);
      }
    }

    // Test GET /credit/client/:id
    try {
      const clientCredits = await axios.get(`${BASE_URL}/credit/client/test-id`);
      console.log('✅ Route GET /credit/client/:id fonctionnelle');
    } catch (error) {
      if (error.response?.status === 404) {
        console.log('✅ Route GET /credit/client/:id fonctionnelle (404 attendu pour test-id)');
      } else {
        console.log('❌ Route GET /credit/client/:id:', error.response?.status || error.message);
      }
    }

    console.log('\n3️⃣ Test de création d\'un crédit...');
    
    const testCredit = {
      totalCredit: 1000,
      payedCredit: [
        {
          part: 500,
          date: new Date().toISOString(),
          method: 'cheque',
          natureTranche: 'Avance'
        }
      ],
      client: 'test-client-id',
      affaire: 'test-affaire-id'
    };

    try {
      const createdCredit = await axios.post(`${BASE_URL}/credit`, testCredit);
      console.log('✅ Création de crédit fonctionnelle');
      console.log('   ID du crédit créé:', createdCredit.data.newCredit?._id);
    } catch (error) {
      console.log('⚠️ Création de crédit:', error.response?.status || error.message);
      if (error.response?.data) {
        console.log('   Détails:', error.response.data);
      }
    }

    console.log('\n4️⃣ Test des traductions...');
    
    try {
      const frTranslations = await axios.get(`${BASE_URL}/translations/fr`);
      const hasHonoraires = frTranslations.data.AFFAIRES?.HONORAIRES;
      if (hasHonoraires) {
        console.log('✅ Traductions françaises chargées');
        console.log('   Clés HONORAIRES présentes:', Object.keys(hasHonoraires).length);
      } else {
        console.log('❌ Clés HONORAIRES manquantes dans les traductions');
      }
    } catch (error) {
      console.log('❌ Erreur chargement traductions:', error.response?.status || error.message);
    }

    console.log('\n🎉 Tests terminés!');
    
  } catch (error) {
    console.error('❌ Erreur générale:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 Assurez-vous que le serveur backend est démarré sur le port 3000');
    }
  }
}

// Exécuter les tests
testHonoraireAPI(); 