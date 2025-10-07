import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { IAudiance } from '../core/models/audiance';
import { tap, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AudianceService {
  private baseUrl = `${environment.baseurl}/audiances` ; 

  constructor(private http: HttpClient) {}

  getAudiencesByAffaireId(affaireId: number): Observable<IAudiance[]> {
    return this.http.get<IAudiance[]>(`${this.baseUrl}/byAffaire/${affaireId}`);
  }

   getAudiencesByDate(date: string): Observable<IAudiance[]> {
    const url = `${this.baseUrl}/byDate/${date}`;
    return this.http.get<IAudiance[]>(url);
  }

   addAudience(audience: any , adminID :string | undefined, affaireId:Number): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/${adminID}/${affaireId}`, audience);
  }



  getAllAudiance() : Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/save`);
  }
   updateAudience(id: number, audience: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, audience);
  }

   deleteAudience(id: any): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${id}`);
  }

  getAllByAdmin(adminId : any) : Observable<any>{ 
     return this.http.get<any>(`${this.baseUrl}/admin/${adminId}`)
  }
  addIntervToAudiance(audianceId: any, intervenantId: any): Observable<any>{
    console.log(`Adding intervenant ${intervenantId} to audiance ${audianceId}`);
    if (!audianceId || !intervenantId) {
      console.error('addIntervToAudiance: Missing required parameters', { audianceId, intervenantId });
      return throwError(() => new Error('ID d\'audience ou d\'intervenant invalide'));
    }
    
    return this.http.post<any>(`${this.baseUrl}/intervenant/${audianceId}`, { intervenantId })
      .pipe(
        tap(response => console.log('Intervenant added successfully to audience', response)),
        catchError(error => {
          console.error('Error adding intervenant to audience:', error);
          return throwError(() => new Error(`Erreur lors de l'ajout de l'intervenant à l'audience: ${error.message || 'Erreur inconnue'}`));
        })
      );
  }
}
