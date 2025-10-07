// Script pour forcer le rechargement des traductions
console.log('🔄 Forçage du rechargement des traductions...');

// Nettoyer le cache localStorage des traductions
localStorage.removeItem('ngx-translate-cache');
localStorage.removeItem('language');
localStorage.removeItem('translations');

// Définir la langue française explicitement
localStorage.setItem('language', 'fr');

console.log('✅ Cache des traductions nettoyé');
console.log('🔄 Rechargement de la page...');

// Recharger la page
window.location.reload(true); 