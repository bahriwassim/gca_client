// guards/check-delays.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { SignalService  } from '../../services/signal.service';

@Injectable({ providedIn: 'root' })
export class CheckDelaysGuard implements CanActivate {
  constructor(private apiService: SignalService ) {}

  canActivate(): boolean {
    this.apiService.checkDelays().subscribe();
    return true; // Autorise toujours l'accès
  }
}