import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, tap, retry, timeout } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class CreditService {

  constructor(private http: HttpClient) { }

  // Méthode utilitaire de gestion d'erreur
  private handleError(error: HttpErrorResponse) {
    console.error('API Error occurred:', error);
    
    // Ne pas traiter l'erreur 404 comme une erreur critique
    // car c'est une situation normale (aucun crédit trouvé)
    if (error.status === 404) {
      return throwError(() => error);
    }
    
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

  postCredit(credit: any): Observable<any> {
    console.log('Sending credit creation request with data:', credit);
    return this.http.post<any>(`${environment.baseurl}/credit`, credit)
      .pipe(
        timeout(30000), // 30 secondes maximum
        tap(response => console.log('Credit created:', response)),
        catchError(this.handleError)
      );
  }

  deleteCredit(creditId: any): Observable<any> { 
    console.log(`Deleting credit with ID: ${creditId}`);
    return this.http.delete<any>(`${environment.baseurl}/credit/${creditId}`)
      .pipe(
        tap(response => console.log('Credit deleted:', response)),
        catchError(this.handleError)
      );
  }

  getCredit(): Observable<any> { 
    return this.http.get<any>(`${environment.baseurl}/credit`)
      .pipe(
        tap(response => console.log('Credits fetched:', response)),
        catchError(this.handleError)
      );
  }

  getCreditInvoice(creditId: any, tranchId: any): Observable<Blob> { 
    const headers = new HttpHeaders({ 'Accept': 'application/pdf' });
    console.log(`Requesting invoice for credit: ${creditId}, tranche: ${tranchId}`);
    
    if (!creditId || !tranchId) {
      console.error('Missing required parameters for invoice generation');
      return throwError(() => new Error('Paramètres manquants pour la génération de la facture'));
    }
    
    return this.http.get(`${environment.baseurl}/credit/invoice/${creditId}/${tranchId}`, {
      headers: headers,
      responseType: 'blob'  
    }).pipe(
      tap(() => console.log('Invoice fetched successfully')),
      catchError(this.handleError)
    );
  }
  
  getCreditByAvocat(avocatId: any): Observable<any> { 
    if (!avocatId) {
      console.error('Missing avocatId parameter');
      return throwError(() => new Error('ID avocat manquant'));
    }
    
    return this.http.get<any>(`${environment.baseurl}/credit/avocat/${avocatId}`)
      .pipe(
        tap(response => console.log(`Credits for avocat ${avocatId} fetched:`, response)),
        catchError(this.handleError)
      );
  }

  getCreditByClient(clientId: any): Observable<any> { 
    if (!clientId) {
      console.error('Missing clientId parameter');
      return throwError(() => new Error('ID client manquant'));
    }
    
    return this.http.get<any>(`${environment.baseurl}/credit/client/${clientId}`)
      .pipe(
        tap(response => console.log(`Credits for client ${clientId} fetched:`, response)),
        catchError(this.handleError)
      );
  }

  getCreditById(creditId: any): Observable<any> { 
    if (!creditId) {
      console.error('Missing creditId parameter');
      return throwError(() => new Error('ID crédit manquant'));
    }
    
    return this.http.get<any>(`${environment.baseurl}/credit/${creditId}`)
      .pipe(
        tap(response => console.log(`Credit ${creditId} fetched:`, response)),
        catchError(this.handleError)
      );
  }

  addTranch(creditId: any, tranch: any): Observable<any> { 
    // Validation des paramètres
    if (!creditId) {
      console.error('Error: creditId is undefined or null');
      return throwError(() => new Error('ID du crédit est requis'));
    }

    if (!tranch || !tranch.part || !tranch.date || !tranch.method) {
      console.error('Error: missing required tranche fields', tranch);
      return throwError(() => new Error('Tous les champs de la tranche sont requis (part, date, method)'));
    }
    
    // Normalisation des données
    const payload = {
      ...tranch,
      part: Number(tranch.part)
    };
    
    // Logs détaillés
    console.log(`Adding tranche to credit ${creditId} with URL: ${environment.baseurl}/credit/tranch/${creditId}`);
    console.log('Payload:', JSON.stringify(payload));
    
    // Requête HTTP avec options avancées
    return this.http.post<any>(
      `${environment.baseurl}/credit/tranch/${creditId}`,
      payload,
      {
        headers: new HttpHeaders({
          'Content-Type': 'application/json'
        })
      }
    ).pipe(
      // Tentative de nouvelle requête en cas d'erreur temporaire
      retry(1),
      // Timeout après 20 secondes
      timeout(20000),
      // Logging de la réponse
      tap(response => {
        console.log('Tranche added successfully, server response:', response);
        if (!response || (!response.payedCredit && !response.newTranche)) {
          console.warn('Server response format is unexpected:', response);
        }
      }),
      // Gestion d'erreur personnalisée
      catchError((error) => {
        console.error('Error adding tranche:', error);
        if (error.error) {
          console.error('Error details:', error.error);
          if (error.error.message) {
            console.error('Server error message:', error.error.message);
          }
        }
        return this.handleError(error);
      })
    );
  }

  deleteTranch(trancheId: any, creditId: any): Observable<any> { 
    if (!trancheId || !creditId) {
      console.error('Missing required parameters for tranche deletion');
      return throwError(() => new Error('Paramètres manquants pour la suppression de la tranche'));
    }
    
    console.log(`Deleting tranche ${trancheId} from credit ${creditId}`);
    return this.http.delete<any>(`${environment.baseurl}/credit/tranch/${trancheId}/${creditId}`)
      .pipe(
        tap(response => console.log('Tranche deleted:', response)),
        catchError(this.handleError)
      );
  }

  updateTotal(total: any, creditId: any): Observable<any> { 
    if (!creditId) {
      console.error('Missing creditId parameter for total update');
      return throwError(() => new Error('ID crédit manquant pour la mise à jour du total'));
    }
    
    if (total === undefined || total.totalCredit === undefined) {
      console.error('Missing total data for update');
      return throwError(() => new Error('Données de total manquantes'));
    }
    
    console.log(`Updating total for credit ${creditId}:`, total);
    return this.http.put<any>(`${environment.baseurl}/credit/total/${creditId}`, total)
      .pipe(
        tap(response => console.log('Total updated:', response)),
        catchError(this.handleError)
      );
  }

  updateTranche(tranchId: any, creditId: any, tranch: any): Observable<any> {
    // Validation des paramètres
    if (!tranchId || !creditId) {
      console.error('Missing tranchId or creditId parameters');
      return throwError(() => new Error('IDs tranche ou crédit manquants'));
    }
    
    if (!tranch || !tranch.part || !tranch.date || !tranch.method) {
      console.error('Missing required fields for tranche update', tranch);
      return throwError(() => new Error('Champs requis manquants pour la mise à jour de la tranche'));
    }
    
    // S'assurer que part est un nombre
    const payload = {
      ...tranch,
      part: Number(tranch.part)
    };
    
    console.log(`Updating tranche ${tranchId} in credit ${creditId}:`, payload);
    return this.http.put<any>(`${environment.baseurl}/credit/tranch/${creditId}/${tranchId}`, payload)
      .pipe(
        retry(1),
        timeout(15000),
        tap(response => console.log('Tranche updated:', response)),
        catchError(this.handleError)
      );
  }
}
