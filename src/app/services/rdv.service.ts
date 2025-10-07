import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from '../core/service/auth.service'; // Ajoutez cette importation


@Injectable({
  providedIn: 'root'
})
export class RdvService {
  private apiUrl = '${environment.apiUrl}/rdvs'; 

  constructor(private http: HttpClient,     private authService: AuthService // Injectez le service d'authentification
  ) { }

  getPendingRdvs(avocatId: any | null): Observable<any[]> {
    return this.http.get<any[]>(`${environment.baseurl}/rdvs/all/${avocatId}`)
      .pipe(
        map(data => {
          // Sanitize the data
          return Array.isArray(data) ? data.map(rdv => {
            if (!rdv) return null;
            return {
              ...rdv,
              displonibilty: rdv.displonibilty || { date: null },
              reservationTime: rdv.reservationTime || null
            };
          }).filter(rdv => rdv !== null) : [];
        }),
        catchError(error => {
          console.error('Error fetching RDVs:', error);
          return [];
        })
      );
  }

  confirmReservation(clientId: number, availabilityId: number): Observable<any> {
    return this.http.post<any>(`${environment.baseurl}/rdvs/confirm-reservation`, { clientId, availabilityId });
  }

  acceptRdv(id: String): Observable<void> {
    return this.http.put<void>(`${environment.baseurl}/rdvs/accept/${id}`, null );
  }

  rejectRdv(id: String): Observable<void> {
    return this.http.put<void>(`${environment.baseurl}/rdvs/refuse/${id}`, null );
  }

  getRdvByClient(id :string ):Observable<any>{
     return this.http.get<any>(`${environment.baseurl}/rdvs/user/${id}`)
  }
 
  deleteRdv(id: string) {
    // Utilisez le même endpoint que dans le backend
    return this.http.delete(`${environment.baseurl}/rdvs/${id}`, {
      headers: {
        'Authorization': `Bearer ${this.authService.getToken()}`
      }
    });
  }
}

