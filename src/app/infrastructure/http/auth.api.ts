import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CredencialesLogin, Sesion } from '../../domain/modelos/sesion.model';
import { API_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);

  login(credenciales: CredencialesLogin): Observable<Sesion> {
    return this.http.post<Sesion>(`${API_URL}/auth/login`, credenciales);
  }
}
