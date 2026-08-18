import { Component, OnInit } from '@angular/core';
import {
  EstudianteService,
  Materia,
  Estudiante,
  InscripcionRequest,
} from '../../services/estudiante.service';

@Component({
  selector: 'app-inscripcion',
  templateUrl: './inscripcion.component.html',
  styleUrls: ['./inscripcion.component.css'],
})
export class InscripcionComponent implements OnInit {
  estudiantes: Estudiante[] = [];
  materias: Materia[] = [];
  estudianteSeleccionadoId: number = 0;
  materiasSeleccionadas: number[] = [];
  mensaje: string = '';
  esError: boolean = false;

  constructor(private estudianteService: EstudianteService) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.estudianteService
      .getEstudiantes()
      .subscribe((data: Estudiante[]) => (this.estudiantes = data));

    this.estudianteService
      .getMaterias()
      .subscribe((data: Materia[]) => (this.materias = data));
  }

  onMateriaChange(materiaId: number, event: any): void {
    if (event.target.checked) {
      if (this.materiasSeleccionadas.length >= 3) {
        alert('Solo puedes seleccionar un máximo de 3 materias.');
        event.target.checked = false;
        return;
      }
      this.materiasSeleccionadas.push(materiaId);
    } else {
      this.materiasSeleccionadas = this.materiasSeleccionadas.filter(
        (id) => id !== materiaId
      );
    }
  }

  guardarInscripcion(): void {
    if (
      !this.estudianteSeleccionadoId ||
      this.materiasSeleccionadas.length === 0
    ) {
      this.mensaje = 'Selecciona un estudiante y al menos una materia.';
      this.esError = true;
      return;
    }

    const payload: InscripcionRequest = {
      estudianteId: Number(this.estudianteSeleccionadoId),
      materiasIds: this.materiasSeleccionadas,
    };

    this.estudianteService.inscribirMaterias(payload).subscribe({
      next: (res: { mensaje?: string }) => {
        this.mensaje = res.mensaje || 'Inscripción realizada exitosamente.';
        this.esError = false;
        this.materiasSeleccionadas = [];
      },
      error: (err: any) => {
        this.mensaje =
          err.error?.mensaje || 'Error al procesar la inscripción.';
        this.esError = true;
      },
    });
  }
}
