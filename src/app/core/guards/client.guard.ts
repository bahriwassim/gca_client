import { inject } from '@angular/core';
import { Router, type ActivatedRouteSnapshot, type CanActivateFn, type RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../service/auth.service';
import { Role } from '../constant/role';

export const clientGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  if (!authService.isLoggedIn()) {
    console.log('❌ Utilisateur non connecté - redirection vers login');
    router.navigate(['/client/login']);
    return false;
  }

  const user = authService.getCurrentUser();
  
  if (user?.role === Role.CLIENT) {
    console.log('✅ Client authentifié - accès autorisé');
    return true;
  }
  
  // Si c'est un admin ou sous-admin, rediriger vers leur espace
  if (user?.role === Role.ADMIN) {
    console.log('🔄 Admin détecté - redirection vers espace admin');
    router.navigate(['/administrator']);
    return false;
  }
  
  if (user?.role === Role.SOUSADMIN) {
    console.log('🔄 Sous-admin détecté - redirection vers espace sous-admin');
    router.navigate(['/sousadministrator']);
    return false;
  }
  
  // Rôle non reconnu, rediriger vers login
  console.log('❌ Rôle non autorisé - redirection vers login');
  router.navigate(['/client/login']);
  return false;
};