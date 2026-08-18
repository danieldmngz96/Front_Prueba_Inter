import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Estudiante {
  id?: number;
  nombre: string;
  documento: string;
  email: string;
  materiasInscritas?: string[];
}

export interface Materia {
  id: number;
  nombre: string;
  creditos?: number;
  profesorId?: number;
  profesorNombre?: string;
}

export interface InscripcionRequest {
  estudianteId: number;
  materiasIds: number[];
}

@Injectable({
  providedIn: 'root',
})
export class EstudianteService {
  private apiUrl = 'https://localhost:7190/api/estudiantes';

  constructor(private http: HttpClient) {}

  getEstudiantes(): Observable<Estudiante[]> {
    return this.http.get<Estudiante[]>(this.apiUrl);
  }

  getMaterias(): Observable<Materia[]> {
    return this.http.get<Materia[]>(`${this.apiUrl}/materias`);
  }

  crearEstudiante(dto: Estudiante): Observable<Estudiante> {
    return this.http.post<Estudiante>(this.apiUrl, dto);
  }

  inscribirMaterias(dto: InscripcionRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/inscribir`, dto);
  }

  eliminarEstudiante(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
