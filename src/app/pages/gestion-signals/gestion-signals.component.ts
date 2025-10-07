// src/app/pages/gestion-signals/gestion-signals.component.ts

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // Importez CommonModule
import { SignalService } from '../../services/signal.service'; // Importez le service
import { ToastrService } from 'ngx-toastr';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Signal } from '../../models/signal.model';
import { catchError, finalize } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-gestion-signals',
  templateUrl: './gestion-signals.component.html',
  styleUrls: ['./gestion-signals.component.scss'],
  standalone: true, // Indique que le composant est standalone
  imports: [
    CommonModule, // Importez CommonModule pour utiliser ngClass, date pipe, etc.
    TranslateModule
  ],
})
export class GestionSignalsComponent implements OnInit {
  signals: Signal[] = [];
  isLoading: boolean = false;
  processingSignals: Set<string> = new Set();

  constructor(
    private signalService: SignalService,
    private toastr: ToastrService,
    private translate: TranslateService
  ) {} // Injectez le service

  ngOnInit(): void {
    this.loadSignals();
  }

  /**
   * Normalise le type de signal pour la traduction (ex: 'Documents Cassation' => 'DOCUMENTS_CASSATION')
   */
  normalizeSignalType(type: string): string {
    if (!type) return '';
    // Cas spéciaux
    if (type.toLowerCase() === 'documents cassation') return 'DOCUMENTS_CASSATION';
    if (type.toLowerCase() === 'cassation') return 'CASSATION';
    if (type.toLowerCase() === 'convocation (appel)') return 'CONVOCATION_APPEAL';
    // Par défaut : majuscules + remplace espaces/parenthèses par _
    return type.replace(/\s|\(|\)/g, '_').toUpperCase();
  }

  loadSignals(): void {
    this.isLoading = true;
    
    this.signalService.getAllSignals().subscribe({
      next: (data: Signal[]) => {
        this.signals = data.map(signal => {
          const formattedDate = new Date(signal.dateSignal).toLocaleDateString();
          
          // Traiter les messages codés (ex: "PUBLICATION_DEADLINE:01/01/2023")
          let message = signal.message;
          if (message && message.includes(':')) {
            const parts = message.split(':');
            if (parts.length === 2) {
              const key = parts[0];
              const date = parts[1];
              
              // Vérifier d'abord dans NOTIFICATIONS puis dans SIGNALS si la clé existe
              if (this.translate.instant(`NOTIFICATIONS.${key}`)) {
                message = this.translate.instant(`NOTIFICATIONS.${key}`, { date: date });
              } else if (this.translate.instant(`SIGNALS.${key}`)) {
                message = this.translate.instant(`SIGNALS.${key}`, { date: date });
              }
            }
          }
          
          // Si le type contient "APPEAL" ou "APPEL", utiliser la clé CONVOCATION_APPEAL
          let signalType = signal.type;
          if (signalType && (signalType.toUpperCase().includes('APPEAL') || signalType.toUpperCase().includes('APPEL'))) {
            signalType = 'CONVOCATION_APPEAL';
          }
          
          return {
            ...signal,
            _id: signal._id,
            title: signal.title || signalType,
            message: message,
            dateSignal: formattedDate,
            isRead: !!signal.isRead,
            dossierNumber: signal.dossierNumber || 'N/A',
            daysRemaining: signal.daysRemaining || 0,
            type: signalType
          } as Signal;
        });
      },
      error: (error) => {
        console.error('Error fetching signals:', error);
        this.toastr.error(this.translate.instant('SIGNALS.ERRORS.LOAD_SIGNALS'));
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  markAsRead(id: string): void {
    if (!id || this.processingSignals.has(id)) {
      return;
    }

    this.processingSignals.add(id);
    const signalIndex = this.signals.findIndex(sig => sig._id === id);
    
    if (signalIndex === -1) {
      this.processingSignals.delete(id);
      return;
    }

    // Optimistic update
    this.signals[signalIndex] = {
      ...this.signals[signalIndex],
      isRead: true
    };

    this.signalService.markSignalAsRead(id)
      .pipe(
        catchError(error => {
          console.error('Error marking signal as read:', error);
          // Revert optimistic update
          if (signalIndex !== -1) {
            this.signals[signalIndex] = {
              ...this.signals[signalIndex],
              isRead: false
            };
          }
          this.toastr.error(this.translate.instant('SIGNALS.ERRORS.MARK_AS_READ'));
          return of(null);
        }),
        finalize(() => {
          this.processingSignals.delete(id);
        })
      )
      .subscribe(response => {
        if (response) {
          this.toastr.success(this.translate.instant('SIGNALS.SUCCESS.MARKED_AS_READ'));
        }
      });
  }

  deleteSignal(id: string): void {
    if (!id || this.processingSignals.has(id)) {
      return;
    }

    this.processingSignals.add(id);
    const signalToDelete = this.signals.find(sig => sig._id === id);
    
    if (!signalToDelete) {
      this.processingSignals.delete(id);
      return;
    }

    // Optimistic update
    this.signals = this.signals.filter(sig => sig._id !== id);

    this.signalService.deleteSignal(id)
      .pipe(
        catchError(error => {
          console.error('Error deleting signal:', error);
          // Revert optimistic update
          this.signals = [...this.signals, signalToDelete];
          this.toastr.error(this.translate.instant('SIGNALS.ERRORS.DELETE'));
          return of(null);
        }),
        finalize(() => {
          this.processingSignals.delete(id);
        })
      )
      .subscribe(response => {
        if (response) {
          this.toastr.success(this.translate.instant('SIGNALS.SUCCESS.DELETED'));
        }
      });
  }
}