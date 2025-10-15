import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { School } from '../models/school';

@Injectable({
  providedIn: 'root'
})
export class SchoolService {
  private apiUrl = 'http://localhost:8080/api/schools';

  constructor(private http: HttpClient) {}

  getAllSchools(): Observable<School[]> {
    console.log('Appel API vers:', this.apiUrl);
    return this.http.get<School[]>(this.apiUrl).pipe(
      map((schools: School[]) => {
        console.log('🔍 Données brutes reçues du backend:', schools);
        
        return schools.map((school, index) => {
          console.log(`\n📋 École ${index}: ${school.nomEcoleFr}`);
            console.log('signature brut:', school.signature ? `${school.signature.substring(0, 50)}...` : 'null/undefined');

          console.log('LogoFr brut:', school.logoFr ? `${school.logoFr.substring(0, 50)}...` : 'null/undefined');
          console.log('LogoAr brut:', school.logoAr ? `${school.logoAr.substring(0, 50)}...` : 'null/undefined');
          
          // Le backend envoie déjà du base64, on ajoute juste le préfixe data:image
          const processedSchool = {
            ...school,
            signature: school.signature ? `data:image/png;base64,${school.signature}` : null,

            logoFr: school.logoFr ? `data:image/png;base64,${school.logoFr}` : null,
            logoAr: school.logoAr ? `data:image/png;base64,${school.logoAr}` : null
          };
            console.log('signature traité:', processedSchool.signature ? '✅ Image formatée' : '❌ Pas d\'image');

          console.log('LogoFr traité:', processedSchool.logoFr ? '✅ Image formatée' : '❌ Pas d\'image');
          console.log('LogoAr traité:', processedSchool.logoAr ? '✅ Image formatée' : '❌ Pas d\'image');
          
          return processedSchool;
        });
      }),
      catchError(this.handleError)
    );
  }

  getSchoolByName(nomEcoleFr: string): Observable<School> {
    return this.http.get<School>(`${this.apiUrl}/${nomEcoleFr}`).pipe(
      map((school: School) => ({
        ...school,
          signature: school.signature ? `data:image/png;base64,${school.signature}` : null,

        logoFr: school.logoFr ? `data:image/png;base64,${school.logoFr}` : null,
        logoAr: school.logoAr ? `data:image/png;base64,${school.logoAr}` : null
      })),
      catchError(this.handleError)
    );
  }

  addSchool(school: School, signature?: File, logoFr?: File, logoAr?: File): Observable<School> {
  const formData = new FormData();

  const schoolData = { ...school };
  delete schoolData.signature;
  delete schoolData.logoFr;
  delete schoolData.logoAr;

  formData.append('school', JSON.stringify(schoolData));

  if (signature) {
    formData.append('signature', signature);
  }
  if (logoFr) {
    formData.append('logoFr', logoFr);
  }
  if (logoAr) {
    formData.append('logoAr', logoAr);
  }

  return this.http.post<School>(this.apiUrl, formData).pipe(
    catchError(this.handleError)
  );
}


updateSchool(nomEcoleFr: string, school: School, signature?: File, logoFr?: File, logoAr?: File): Observable<School> {
  const formData = new FormData();

  const schoolData = { ...school };
  delete schoolData.signature;
  delete schoolData.logoFr;
  delete schoolData.logoAr;

  formData.append('school', JSON.stringify(schoolData));

  if (signature) {
    formData.append('signature', signature);
  }
  if (logoFr) {
    formData.append('logoFr', logoFr);
  }
  if (logoAr) {
    formData.append('logoAr', logoAr);
  }

  return this.http.put<School>(`${this.apiUrl}/${nomEcoleFr}`, formData).pipe(
    catchError(this.handleError)
  );
}


  deleteSchool(nomEcoleFr: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${nomEcoleFr}`).pipe(
      catchError(this.handleError)
    );
  }

  // Méthode utilitaire pour convertir un fichier en base64 (pour l'aperçu)
  convertFileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
      reader.readAsDataURL(file);
    });
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Une erreur est survenue';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Erreur: ${error.error.message}`;
    } else {
      if (error.status === 400 && error.error.includes('existe déjà')) {
        errorMessage = error.error;
      } else if (error.status === 404) {
        errorMessage = `École non trouvée: ${error.error || error.message}`;
      } else {
        errorMessage = `Code d'erreur: ${error.status}\nMessage: ${error.error || error.message}`;
      }
    }
    return throwError(() => new Error(errorMessage));
  }
}