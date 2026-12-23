import { Component, DestroyRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { RouterLink } from '@angular/router';
import { Envio, ETIQUETAS_DOCUMENTO, TipoDocumentoImpresion } from '../../../domain/modelos/envio.model';
import { ApiError } from '../../../infrastructure/http/api-error';
import { EnviosApi } from '../../../infrastructure/http/envios.api';
import { formatearCop, formatearFechaHora, formatearNumero, nombreCompleto } from '../../../shared/formato';
import { IconoComponente } from '../../../shared/iconos/icono';
import {
  DatosDocumentoDialogo,
  DocumentoDialogoComponent,
} from '../documentos/documento-dialogo';

@Component({
  selector: 'app-confirmacion',
  standalone: true,
  imports: [RouterLink, IconoComponente],
  templateUrl: './confirmacion.html',
  styleUrl: './confirmacion.scss',
})
export class ConfirmacionPage implements OnInit {
  private readonly enviosApi = inject(EnviosApi);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);

  readonly formatearCop = formatearCop;
  readonly formatearNumero = formatearNumero;
  readonly formatearFechaHora = formatearFechaHora;
  readonly nombreCompleto = nombreCompleto;
  readonly etiquetasDocumento = ETIQUETAS_DOCUMENTO;

  readonly numeroRemesa = input.required<string>();
  readonly envio = signal<Envio | null>(null);
  readonly cargando = signal(true);
  readonly error = signal<string | null>(null);

  readonly remitenteNombre = computed(() => {
    const envio = this.envio();
    return envio ? nombreCompleto(envio.remitente) : '';
  });

  ngOnInit(): void {
    const numero = Number(this.numeroRemesa());
    const estado = (history.state as { envio?: Envio } | null)?.envio;

    if (estado && estado.numeroRemesa === numero) {
      this.envio.set(estado);
      this.cargando.set(false);
      return;
    }

    this.cargar();
  }

  reintentar(): void {
    this.cargar();
  }

  abrirDocumento(tipo: TipoDocumentoImpresion): void {
    const envio = this.envio();
    if (!envio) {
      return;
    }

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

  private cargar(): void {
    const numero = Number(this.numeroRemesa());

    if (!Number.isSafeInteger(numero) || numero <= 0) {
      this.cargando.set(false);
      this.error.set('El número de remesa indicado no es válido.');
      return;
    }

    this.cargando.set(true);
    this.error.set(null);
    this.envio.set(null);

    this.enviosApi
      .obtener(numero)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (envio) => {
          this.envio.set(envio);
          this.cargando.set(false);
        },
        error: (error: unknown) => {
          this.cargando.set(false);
          this.error.set(
            error instanceof ApiError
              ? error.message
              : 'No fue posible consultar la remesa. Inténtalo nuevamente.',
          );
        },
      });
  }
}
