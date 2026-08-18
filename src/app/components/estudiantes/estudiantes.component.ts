import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import {
  EstudianteService,
  Estudiante,
  Materia,
} from '../../services/estudiante.service';

@Component({
  selector: 'app-estudiantes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './estudiantes.component.html',
  styleUrls: ['./estudiantes.component.css'],
})
export class EstudiantesComponent implements OnInit {
  // Formulario Crear Estudiante
  nuevoNombre: string = '';
  nuevoDocumento: string = '';
  nuevoEmail: string = '';

  // Sección Inscripción
  estudianteIdSeleccionado: number | null = null;
  materiasDisponibles: Materia[] = [];
  materiasSeleccionadasIds: number[] = [];
  mensajeRespuesta: string = '';

  // Tabla
  estudiantes: Estudiante[] = [];

  constructor(private estudianteService: EstudianteService) {}

  ngOnInit(): void {
    this.cargarEstudiantes();
    this.cargarMaterias();
  }

  cargarEstudiantes(): void {
    this.estudianteService.getEstudiantes().subscribe({
      next: (data: Estudiante[]) => (this.estudiantes = data),
      error: (err) => console.error('Error al cargar estudiantes', err),
    });
  }

  cargarMaterias(): void {
    this.estudianteService.getMaterias().subscribe({
      next: (data: Materia[]) => (this.materiasDisponibles = data),
      error: (err) => console.error('Error al cargar materias', err),
    });
  }

  crearEstudiante(): void {
    if (!this.nuevoNombre || !this.nuevoDocumento || !this.nuevoEmail) {
      Swal.fire({
        title: 'Campos incompletos',
        text: 'Por favor diligencia todos los campos del estudiante.',
        icon: 'warning',
        confirmButtonColor: '#2563eb',
      });
      return;
    }

    const payload: Estudiante = {
      nombre: this.nuevoNombre,
      documento: this.nuevoDocumento,
      email: this.nuevoEmail,
    };

    this.estudianteService.crearEstudiante(payload).subscribe({
      next: () => {
        Swal.fire({
          title: '¡Estudiante Registrado!',
          text: 'El estudiante fue guardado exitosamente.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false,
        });

        this.nuevoNombre = '';
        this.nuevoDocumento = '';
        this.nuevoEmail = '';
        this.cargarEstudiantes();
      },
      error: (err) => {
        Swal.fire({
          title: 'Error',
          text: err.error?.mensaje || 'Error al guardar estudiante.',
          icon: 'error',
          confirmButtonColor: '#ef4444',
        });
      },
    });
  }

  toggleMateria(id: number): void {
    const index = this.materiasSeleccionadasIds.indexOf(id);

    if (index > -1) {
      this.materiasSeleccionadasIds.splice(index, 1);
    } else {
      if (this.materiasSeleccionadasIds.length < 3) {
        this.materiasSeleccionadasIds.push(id);
      } else {
        // 🔥 SweetAlert Exótico tipo Toast Dark/Neon
        Swal.fire({
          icon: 'warning',
          title: '⚠️ ¡Cupo Lleno!',
          text: 'Solo puedes seleccionar un máximo de 3 materias.',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
          background: '#0f172a',
          color: '#f8fafc',
          iconColor: '#f59e0b',
          customClass: {
            popup: 'animated bounceInRight',
          },
        });
      }
    }
  }

  soloNumeros(event: any): void {
    const input = event.target as HTMLInputElement;
    this.nuevoDocumento = input.value.replace(/[^0-9]/g, '');
  }

  inscribir(): void {
    if (!this.estudianteIdSeleccionado) {
      Swal.fire({
        title: 'Atención',
        text: 'Debes seleccionar un estudiante.',
        icon: 'warning',
        confirmButtonColor: '#2563eb',
      });
      return;
    }

    if (this.materiasSeleccionadasIds.length === 0) {
      Swal.fire({
        title: 'Atención',
        text: 'Selecciona al menos una materia.',
        icon: 'warning',
        confirmButtonColor: '#2563eb',
      });
      return;
    }

    const payload = {
      estudianteId: Number(this.estudianteIdSeleccionado),
      materiasIds: this.materiasSeleccionadasIds,
    };

    this.estudianteService.inscribirMaterias(payload).subscribe({
      next: (res: any) => {
        Swal.fire({
          title: '¡Inscripción Exitosa!',
          text: res.mensaje || 'Las materias han sido inscritas correctamente.',
          icon: 'success',
          timer: 2000,
          showConfirmButton: false,
        });

        this.materiasSeleccionadasIds = [];
        this.cargarEstudiantes();
      },
      error: (err) => {
        Swal.fire({
          title: 'Error en la inscripción',
          text: err.error?.mensaje || 'Error al procesar inscripción.',
          icon: 'error',
          confirmButtonColor: '#ef4444',
        });
      },
    });
  }

  eliminar(id?: number): void {
    if (!id) return;

    Swal.fire({
      title: '¿Estás seguro?',
      text: 'Se eliminará el registro de este estudiante.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    }).then((result) => {
      if (result.isConfirmed) {
        this.estudianteService.eliminarEstudiante(id).subscribe({
          next: () => {
            Swal.fire({
              title: 'Eliminado',
              text: 'Estudiante eliminado correctamente.',
              icon: 'success',
              timer: 1500,
              showConfirmButton: false,
            });
            this.cargarEstudiantes();
          },
          error: (err) => {
            Swal.fire({
              title: 'Error',
              text: err.error?.mensaje || 'Error al eliminar el estudiante.',
              icon: 'error',
              confirmButtonColor: '#ef4444',
            });
          },
        });
      }
    });
  }
}
