import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Envio, RegistrarEnvioSolicitud } from '../../domain/modelos/envio.model';
import { API_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class EnviosApi {
  private readonly http = inject(HttpClient);

  registrar(solicitud: RegistrarEnvioSolicitud): Observable<Envio> {
    return this.http.post<Envio>(`${API_URL}/envios`, solicitud);
  }

  listar(): Observable<Envio[]> {
    return this.http.get<Envio[]>(`${API_URL}/envios`);
  }

  obtener(numeroRemesa: number): Observable<Envio> {
    return this.http.get<Envio>(`${API_URL}/envios/${numeroRemesa}`);
  }
}
