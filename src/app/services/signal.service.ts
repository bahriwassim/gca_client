// src/app/services/signal.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Signal } from '../models/signal.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SignalService {
  private apiUrl = `${environment.baseurl}/signals`;

  constructor(private http: HttpClient) {}

  /**
   * Récupère tous les signaux.
   * @returns Un Observable contenant la liste des signaux.
   */
  getAllSignals(): Observable<Signal[]> {
    return this.http.get<Signal[]>(this.apiUrl);
  }

  /**
   * Vérifie les délais et génère les signaux si nécessaire.
   * @returns Un Observable contenant la réponse du serveur.
   */
  checkDelays(): Observable<any> {
    return this.http.get(`${this.apiUrl}/check-delays`);
  }

  /**
   * Récupère les signaux associés à une affaire spécifique.
   * @param affaireId L'ID de l'affaire.
   * @returns Un Observable contenant la liste des signaux associés à l'affaire.
   */
  getSignalsByAffaire(affaireId: string): Observable<Signal[]> {
    return this.http.get<Signal[]>(`${this.apiUrl}/affaire/${affaireId}`);
  }

  /**
   * Supprime un signal par son ID.
   * @param id L'ID du signal à supprimer.
   * @returns Un Observable contenant la réponse du serveur.
   */
  deleteSignal(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  /**
   * Marque un signal comme lu.
   * @param id L'ID du signal à marquer comme lu.
   * @returns Un Observable contenant le signal mis à jour.
   */
  markSignalAsRead(id: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/read`, {
      isRead: true,
      dateRead: new Date().toISOString()
    });
  }
}