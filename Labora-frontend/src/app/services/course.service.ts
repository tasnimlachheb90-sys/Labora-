import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CourseService {

  private apiUrl = 'http://localhost:3001/api/courses';

  constructor(private http: HttpClient) {}

  private authHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : new HttpHeaders();
  }

  // Récupérer tous les cours
  getCourses(): Observable<any> {
    return this.http.get(this.apiUrl, { headers: this.authHeaders() });
  }

  // Ajouter un cours
  addCourse(course: any): Observable<any> {
    return this.http.post(this.apiUrl, course, { headers: this.authHeaders() });
  }

  // Modifier un cours
  updateCourse(id: number, course: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, course, { headers: this.authHeaders() });
  }

  // Supprimer un cours
  deleteCourse(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`, { headers: this.authHeaders() });
  }
}