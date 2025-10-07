import { inject } from '@angular/core';
import { Router, type ActivatedRouteSnapshot, type CanActivateFn, type RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../service/auth.service';

export const authGuard: CanActivateFn = (route:ActivatedRouteSnapshot, state:RouterStateSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  if(authService.isLoggedIn()){
     console.log('✅ Utilisateur authentifié - accès autorisé');
     return true ;
  }else{
     console.log('❌ Utilisateur non authentifié - redirection vers login');
     router.navigate(['/client/login']);
     return false;
  }
 };
