# 🔧 Guide de Dépannage - Page Honoraire

## 🚨 Problèmes Courants et Solutions

### 1. **Page ne se charge pas**

**Symptômes :**
- Page blanche
- Erreur 404
- Console vide

**Solutions :**
```bash
# 1. Vérifier que le backend est démarré
cd GCA-BACKEND
npm start

# 2. Vérifier que le frontend est démarré
cd GCA-CLIENT
ng serve

# 3. Vérifier l'URL
http://localhost:4200/admin/honoraire
```

### 2. **Erreur "Aucun crédit trouvé"**

**Symptômes :**
- Message "Aucun crédit trouvé pour cet avocat"
- Liste vide

**Solutions :**
```javascript
// 1. Vérifier que l'utilisateur est connecté
// Dans la console du navigateur :
localStorage.getItem('user')

// 2. Vérifier l'ID de l'avocat
// Dans le composant, ajouter :
console.log('Admin ID:', this.adminId);
```

### 3. **Erreur de traduction**

**Symptômes :**
- Texte en anglais ou clés non traduites
- Erreurs dans la console

**Solutions :**
```bash
# 1. Vérifier les fichiers de traduction
ls GCA-CLIENT/src/assets/i18n/

# 2. Vérifier que les clés HONORAIRES sont présentes
grep -r "HONORAIRES" GCA-CLIENT/src/assets/i18n/
```

### 4. **Erreur API**

**Symptômes :**
- Erreurs 500 dans la console
- Requêtes qui échouent

**Solutions :**
```bash
# 1. Vérifier les logs du backend
cd GCA-BACKEND
npm start

# 2. Tester l'API directement
curl http://localhost:3000/api/credit

# 3. Vérifier la base de données
# Dans MongoDB Compass ou mongo shell
```

## 🛠️ Scripts de Diagnostic

### Test Automatique
```bash
# Depuis GCA-CLIENT
node src/test-honoraire.js
```

### Vérification Manuelle
```javascript
// Dans la console du navigateur (F12)
// 1. Vérifier l'état du composant
console.log('Credits:', window.credits);
console.log('Current User:', window.currentUser);

// 2. Tester les services
// Dans le service de traduction
translationService.instant('AFFAIRES.HONORAIRES.TITLE')
```

## 🔍 Points de Vérification

### Frontend
- [ ] Composant `HonorraireComponent` chargé
- [ ] Services injectés correctement
- [ ] Traductions chargées
- [ ] Utilisateur connecté
- [ ] Routes configurées

### Backend
- [ ] Serveur démarré sur le port 3000
- [ ] Routes `/api/credit/*` accessibles
- [ ] Base de données connectée
- [ ] Modèle `Credit` défini
- [ ] Contrôleur `creditController` fonctionnel

### Base de Données
- [ ] Collection `credits` existe
- [ ] Données de test présentes
- [ ] Relations `client` et `affaire` correctes

## 📝 Logs Utiles

### Frontend
```javascript
// Ajouter dans le composant
console.log('ngOnInit - Current User:', this.currentUser);
console.log('loadCreditByAvocat - Response:', res);
console.log('Credits loaded:', this.credits);
```

### Backend
```javascript
// Ajouter dans le contrôleur
console.log('getCreditsByAvocat - avocatId:', avocatId);
console.log('Credits found:', credits.length);
```

## 🚀 Redémarrage Complet

Si rien ne fonctionne, essayez un redémarrage complet :

```bash
# 1. Arrêter tous les processus
# Ctrl+C dans tous les terminaux

# 2. Nettoyer les caches
cd GCA-CLIENT
rm -rf node_modules/.cache
npm cache clean --force

cd GCA-BACKEND
rm -rf node_modules/.cache
npm cache clean --force

# 3. Réinstaller les dépendances
cd GCA-CLIENT
npm install

cd GCA-BACKEND
npm install

# 4. Redémarrer
cd GCA-BACKEND
npm start

# Nouveau terminal
cd GCA-CLIENT
ng serve
```

## 📞 Support

Si les problèmes persistent :
1. Vérifiez les logs complets
2. Testez avec des données de test
3. Vérifiez la configuration de l'environnement
4. Consultez la documentation des services utilisés 