import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = 'https://jsonplaceholder.typicode.com/users';

  constructor(private http: HttpClient) { }

  getUsers(): Observable<User[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      map(users => users.map(u => this.mapToUser(u))),
      catchError(this.handleError)
    );
  }

  getUserById(id: number): Observable<User> {
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      map(u => this.mapToUser(u)),
      catchError(this.handleError)
    );
  }

  createUser(user: Partial<User>): Observable<User> {
    return this.http.post<any>(this.apiUrl, user).pipe(
      map(u => ({ ...user, id: u.id } as User)),
      catchError(this.handleError)
    );
  }

  updateUser(id: number, user: Partial<User>): Observable<User> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, user).pipe(
      map(u => this.mapToUser({ ...u, ...user })),
      catchError(this.handleError)
    );
  }

  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  private mapToUser(u: any): User {
    const nameParts = (u.name || '').split(' ');
    return {
      id: u.id,
      firstName: u.firstName || nameParts[0] || '',
      lastName: u.lastName || nameParts.slice(1).join(' ') || '',
      email: u.email || '',
      department: u.department || u.company?.name || '',
      address: u.address,
      company: u.company
    };
  }

  private handleError(error: HttpErrorResponse) {
    let message = 'An unexpected error occurred.';
    if (error.status === 0) {
      message = 'Network error — please check your connection.';
    } else if (error.status === 404) {
      message = 'Resource not found.';
    } else if (error.status >= 500) {
      message = 'Server error — please try again later.';
    }
    return throwError(() => new Error(message));
  }
}
