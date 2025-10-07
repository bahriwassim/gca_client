// Script pour forcer le rechargement des traductions
(function() {
    // Vider le cache des traductions
    if (localStorage.getItem('language')) {
        localStorage.removeItem('currentLang'); // supprimer l'ancienne clé
        console.log('Cache des traductions vidé');
    }
    
    // Forcer la langue française
    localStorage.setItem('language', 'fr');
    
    // Recharger la page pour appliquer les changements
    if (typeof window !== 'undefined') {
        window.location.reload();
    }
    
    console.log('Traductions rechargées avec la langue française');
})(); 