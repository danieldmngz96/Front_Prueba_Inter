import { Component, computed, inject, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Envio, TipoDocumentoImpresion } from '../../../domain/modelos/envio.model';
import { TITULOS_DOCUMENTO, generarHtmlDocumento } from '../../../shared/documentos/plantilla-documento';
import { imprimirDocumento } from '../../../shared/documentos/impresion';
import { IconoComponente } from '../../../shared/iconos/icono';
import { ToastService } from '../../../shared/toasts/toast.service';

export interface DatosDocumentoDialogo {
  envio: Envio;
  tipo: TipoDocumentoImpresion;
}

@Component({
  selector: 'app-documento-dialogo',
  standalone: true,
  imports: [MatDialogModule, MatTooltipModule, IconoComponente],
  templateUrl: './documento-dialogo.html',
  styleUrl: './documento-dialogo.scss',
})
export class DocumentoDialogoComponent {
  readonly data = inject<DatosDocumentoDialogo>(MAT_DIALOG_DATA);
  private readonly referencia = inject(MatDialogRef<DocumentoDialogoComponent>);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly toast = inject(ToastService);

  readonly tipo = signal<TipoDocumentoImpresion>(this.data.tipo);

  readonly titulo = computed(() => TITULOS_DOCUMENTO[this.tipo()]);
  readonly htmlSeguro = computed<SafeHtml>(() =>
    this.sanitizer.bypassSecurityTrustHtml(
      generarHtmlDocumento(this.data.envio, this.tipo()),
    ),
  );

  cambiarTipo(tipo: TipoDocumentoImpresion): void {
    this.tipo.set(tipo);
  }

  imprimir(): void {
    const abierta = imprimirDocumento(this.data.envio, this.tipo());
    if (!abierta) {
      this.toast.error(
        'El navegador bloqueó la ventana de impresión. Habilita las ventanas emergentes para continuar.',
        'No se pudo abrir la impresión',
      );
    }
  }

  cerrar(): void {
    this.referencia.close();
  }
}
