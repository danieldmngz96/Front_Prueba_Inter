import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { Envio, TipoDocumentoImpresion } from '../../domain/modelos/envio.model';
import { ApiError } from '../../infrastructure/http/api-error';
import { EnviosApi } from '../../infrastructure/http/envios.api';
import {
  formatearCop,
  formatearEntero,
  formatearFechaHora,
  formatearNumero,
  nombreCompleto,
} from '../../shared/formato';
import { IconoComponente } from '../../shared/iconos/icono';
import { ToastService } from '../../shared/toasts/toast.service';
import {
  DatosDocumentoDialogo,
  DocumentoDialogoComponent,
} from '../envios/documentos/documento-dialogo';

@Component({
  selector: 'app-reporte',
  standalone: true,
  imports: [
    RouterLink,
    MatTableModule,
    MatTooltipModule,
    MatProgressBarModule,
    IconoComponente,
  ],
  templateUrl: './reporte.html',
  styleUrl: './reporte.scss',
})
export class ReportePage implements OnInit {
  private readonly enviosApi = inject(EnviosApi);
  private readonly dialog = inject(MatDialog);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly columnas = ['remesa', 'fecha', 'ruta', 'partes', 'carga', 'total', 'acciones'];

  readonly formatearCop = formatearCop;
  readonly formatearNumero = formatearNumero;
  readonly formatearEntero = formatearEntero;
  readonly formatearFechaHora = formatearFechaHora;
  readonly nombreCompleto = nombreCompleto;

  readonly envios = signal<Envio[]>([]);
  readonly busqueda = signal('');
  readonly cargando = signal(true);
  readonly actualizando = signal(false);
  readonly error = signal<string | null>(null);

  readonly filtrados = computed(() => {
    const terminos = this.normalizar(this.busqueda()).split(/\s+/).filter(Boolean);
    if (terminos.length === 0) {
      return this.envios();
    }

    return this.envios().filter((envio) => {
      const texto = this.normalizar(
        [
          envio.numeroRemesa,
          envio.usuarioCreacion,
          envio.remitente.primerNombre,
          envio.remitente.segundoNombre,
          envio.remitente.primerApellido,
          envio.remitente.segundoApellido,
          envio.remitente.numeroDocumento,
          envio.remitente.ciudad,
          envio.remitente.departamento,
          envio.destinatario.primerNombre,
          envio.destinatario.segundoNombre,
          envio.destinatario.primerApellido,
          envio.destinatario.segundoApellido,
          envio.destinatario.numeroDocumento,
          envio.destinatario.ciudad,
          envio.destinatario.departamento,
        ].join(' '),
      );

      return terminos.every((termino) => texto.includes(termino));
    });
  });

  readonly resumen = computed(() => {
    const lista = this.filtrados();
    const totalFacturado = lista.reduce((suma, envio) => suma + envio.liquidacion.totalPagar, 0);
    const pesoTotal = lista.reduce((suma, envio) => suma + envio.paquete.pesoKg, 0);

    return {
      cantidad: lista.length,
      totalFacturado,
      ticketPromedio: lista.length > 0 ? totalFacturado / lista.length : 0,
      pesoTotal,
    };
  });

  ngOnInit(): void {
    this.cargar('inicial');
  }

  actualizarBusqueda(evento: Event): void {
    this.busqueda.set((evento.target as HTMLInputElement).value);
  }

  limpiarBusqueda(): void {
    this.busqueda.set('');
  }

  recargar(): void {
    this.cargar('refresco');
  }

  reintentar(): void {
    this.cargar('inicial');
  }

  abrirDocumento(envio: Envio, tipo: TipoDocumentoImpresion): void {
    const datos: DatosDocumentoDialogo = { envio, tipo };
    this.dialog.open(DocumentoDialogoComponent, {
      data: datos,
      width: 'min(1080px, 96vw)',
      maxWidth: '96vw',
      maxHeight: '94vh',
      panelClass: 'dialogo-documento',
      autoFocus: 'first-tabbable',
    });
  }

  private cargar(modo: 'inicial' | 'refresco'): void {
    const esRefresco = modo === 'refresco';

    if (esRefresco) {
      this.actualizando.set(true);
    } else {
      this.cargando.set(true);
      this.error.set(null);
    }

    this.enviosApi
      .listar()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (envios) => {
          const ordenados = [...envios].sort(
            (a, b) =>
              new Date(b.fechaCreacionUtc).getTime() - new Date(a.fechaCreacionUtc).getTime(),
          );
          this.envios.set(ordenados);
          this.cargando.set(false);
          this.actualizando.set(false);
        },
        error: (error: unknown) => {
          const mensaje =
            error instanceof ApiError
              ? error.message
              : 'No fue posible consultar las ventas registradas.';

          this.cargando.set(false);
          this.actualizando.set(false);

          if (esRefresco) {
            this.toast.error(mensaje, 'No se pudo actualizar el reporte');
          } else {
            this.error.set(mensaje);
          }
        },
      });
  }

  private normalizar(valor: string): string {
    return valor
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }
}
