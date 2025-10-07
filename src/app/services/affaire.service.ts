import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry, tap, timeout } from 'rxjs/operators';
import { environment } from '../../environments/environment';
 
@Injectable({
  providedIn: 'root'
})
export class AffaireService {

  private apiUrl = `${environment.baseurl}/affaires`;

  constructor(private http: HttpClient) { }

  // Méthode pour gérer les erreurs HTTP
  private handleError(error: HttpErrorResponse, operation = 'operation') {
    console.error(`${operation} failed:`, error);
    
    let errorMessage = 'Une erreur est survenue';
    if (error.error instanceof ErrorEvent) {
      // Erreur côté client
      errorMessage = `Erreur: ${error.error.message}`;
      console.error('Client-side error:', error.error.message);
    } else {
      // Erreur côté serveur
      errorMessage = `Code: ${error.status}, Message: ${error.error?.message || error.statusText}`;
      console.error('Server-side error:', {
        status: error.status,
        message: error.error?.message || error.statusText,
        url: error.url
      });
    }
    
    return throwError(() => new Error(errorMessage));
  }

  fetchAffaires(dossierId: number): Observable<any[]> {
    console.log(`Fetching affaires for dossier ID: ${dossierId}`);
    
    if (!dossierId) {
      console.error('fetchAffaires: Dossier ID is invalid or missing');
      return throwError(() => new Error('ID de dossier invalide'));
    }
    
    return this.http.get<any[]>(`${this.apiUrl}/dossier/${dossierId}`)
      .pipe(
        timeout(30000), // 30 secondes max
        tap(response => {
          const responseData = response as any;
          console.log(`${responseData?.data?.length || 0} affaires retrieved successfully`);
        }),
        retry(1), // Réessayer une fois en cas d'erreur temporaire
        catchError(error => this.handleError(error, 'fetchAffaires'))
      );
  }

  getAffaireById(affaireId: any): Observable<any[]> {
    if (!affaireId) {
      console.error('getAffaireById: Affaire ID is invalid or missing');
      return throwError(() => new Error('ID d\'affaire invalide'));
    }
    
    return this.http.get<any[]>(`${this.apiUrl}/${affaireId}`)
      .pipe(
        tap(response => console.log('Affaire details retrieved successfully')),
        catchError(error => this.handleError(error, 'getAffaireById'))
      );
  }

  deleteAffaire(affaireId: number): Observable<void> {
    if (!affaireId) {
      console.error('deleteAffaire: Affaire ID is invalid or missing');
      return throwError(() => new Error('ID d\'affaire invalide'));
    }
    
    return this.http.delete<void>(`${this.apiUrl}/${affaireId}`)
      .pipe(
        tap(() => console.log(`Affaire ${affaireId} deleted successfully`)),
        catchError(error => this.handleError(error, 'deleteAffaire'))
      );
  }

  addAffaire(affaire: any, dossierId: number): Observable<any> {
    if (!dossierId) {
      console.error('addAffaire: Dossier ID is invalid or missing');
      return throwError(() => new Error('ID de dossier invalide'));
    }
    
    console.log(`Adding affaire to dossier ID: ${dossierId}`, affaire);
    affaire.dossier = { id: dossierId };
    
    return this.http.post(`${this.apiUrl}/${dossierId}`, affaire)
      .pipe(
        tap(response => console.log('Affaire added successfully', response)),
        catchError(error => this.handleError(error, 'addAffaire'))
      );
  }

  updateAffaire(affaireID: any, affaire: any): Observable<any> {
    if (!affaireID) {
      console.error('updateAffaire: Affaire ID is invalid or missing');
      return throwError(() => new Error('ID d\'affaire invalide'));
    }
    
    console.log(`Updating affaire ID: ${affaireID}`, affaire);
    return this.http.put(`${this.apiUrl}/${affaireID}`, affaire)
      .pipe(
        tap(response => console.log('Affaire updated successfully', response)),
        catchError(error => this.handleError(error, 'updateAffaire'))
      );
  }
  
  getAllAffaireByAdmin(adminId: any): Observable<any> {
    if (!adminId) {
      console.error('getAllAffaireByAdmin: Admin ID is invalid or missing');
      return throwError(() => new Error('ID admin invalide'));
    }
    
    return this.http.get<any>(`${this.apiUrl}/admin/${adminId}`)
      .pipe(
        tap(response => console.log(`${response?.length || 0} affaires retrieved for admin`)),
        catchError(error => this.handleError(error, 'getAllAffaireByAdmin'))
      );
  }

  getAllAffaireByClient(clientId: any): Observable<any> {
    if (!clientId) {
      console.error('getAllAffaireByClient: Client ID is invalid or missing');
      return throwError(() => new Error('ID client invalide'));
    }
    
    return this.http.get<any>(`${this.apiUrl}/client/${clientId}`)
      .pipe(
        tap(response => console.log(`${response?.length || 0} affaires retrieved for client`)),
        catchError(error => this.handleError(error, 'getAllAffaireByClient'))
      );
  }

  getAllAffaireByAvocat(avocatId: number, filters?: { clientName?: string; folderNumber?: string; degre?: string; page?: number; limit?: number }): Observable<any> {
    if (!avocatId) {
      console.error('getAllAffaireByAvocat: Avocat ID is invalid or missing');
      return throwError(() => new Error('ID avocat invalide'));
    }
    
    let params = new HttpParams()
      .set('page', filters?.page?.toString() || '1')
      .set('limit', filters?.limit?.toString() || '10');

    if (filters?.clientName) {
      params = params.set('clientName', filters.clientName);
    }
    if (filters?.folderNumber) {
      params = params.set('folderNumber', filters.folderNumber);
    }
    if (filters?.degre) {
      params = params.set('degre', filters.degre);
    }

    console.log(`Fetching affaires for avocat ID: ${avocatId} with filters:`, filters);
    return this.http.get<any>(`${this.apiUrl}/avocat/${avocatId}`, { params })
      .pipe(
        tap(response => console.log(`Affaires retrieved for avocat: total=${response?.total || 0}`)),
        catchError(error => this.handleError(error, 'getAllAffaireByAvocat'))
      );
  }

  addIntervToAffaire(affaireId: any, intervenantId: any): Observable<any> {
    if (!affaireId || !intervenantId) {
      console.error('addIntervToAffaire: Missing required parameters', { affaireId, intervenantId });
      return throwError(() => new Error('ID d\'affaire ou d\'intervenant invalide'));
    }
    
    console.log(`Adding intervenant ${intervenantId} to affaire ${affaireId}`);
    return this.http.post<any>(`${this.apiUrl}/intervenant/${affaireId}`, { intervenantId })
      .pipe(
        tap(response => console.log('Intervenant added successfully', response)),
        catchError(error => {
          console.error('Error in addIntervToAffaire:', error);
          return this.handleError(error, 'addIntervToAffaire');
        })
      );
  }

  generateFacture(affaireId: string) {
    if (!affaireId) {
      console.error('generateFacture: Affaire ID is invalid or missing');
      return throwError(() => new Error('ID d\'affaire invalide'));
    }
    
    const headers = new HttpHeaders({ 'Accept': 'application/pdf' });
    console.log(`Generating invoice for affaire ID: ${affaireId}`);

    return this.http.get(`${environment.baseurl}/affaires/generatePdf/${affaireId}`, {
      headers: headers,
      responseType: 'blob'  
    }).pipe(
      tap(() => console.log('Invoice generated successfully')),
      catchError(error => this.handleError(error, 'generateFacture'))
    );
  }
}