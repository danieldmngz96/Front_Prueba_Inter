import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Ciudad, ConfiguracionTarifaria } from '../../domain/modelos/catalogo.model';
import { API_URL } from './api.config';

@Injectable({ providedIn: 'root' })
export class CatalogoApi {
  private readonly http = inject(HttpClient);

  obtenerConfiguracion(): Observable<ConfiguracionTarifaria> {
    return this.http.get<ConfiguracionTarifaria>(`${API_URL}/configuracion/tarifas`);
  }

  listarCiudades(): Observable<Ciudad[]> {
    return this.http.get<Ciudad[]>(`${API_URL}/ciudades`);
  }
}
