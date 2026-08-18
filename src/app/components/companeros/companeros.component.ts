import { Component, OnInit } from '@angular/core';
import { EstudianteService, Materia } from '../../services/estudiante.service';

@Component({
  selector: 'app-companeros',
  templateUrl: './companeros.component.html',
  styleUrls: ['./companeros.component.css'],
})
export class CompanerosComponent implements OnInit {
  materias: Materia[] = [];
  materiaSeleccionadaId: number = 0;
  companeros: string[] = [];

  constructor(private estudianteService: EstudianteService) {}

  ngOnInit(): void {
    this.estudianteService
      .getMaterias()
      .subscribe((data: Materia[]) => (this.materias = data));
  }

  consultarCompaneros(): void {
    if (this.materiaSeleccionadaId > 0) {
      this.estudianteService
        .getCompanerosPorMateria(Number(this.materiaSeleccionadaId))
        .subscribe((data: string[]) => (this.companeros = data));
    } else {
      this.companeros = [];
    }
  }
}
