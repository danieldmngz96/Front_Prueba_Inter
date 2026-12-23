import { Component, effect, input } from '@angular/core';
import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import {
  Ciudad,
} from '../../../domain/modelos/catalogo.model';
import {
  ETIQUETAS_DOCUMENTO,
  TIPOS_DOCUMENTO,
  TipoDocumento,
} from '../../../domain/modelos/envio.model';
import { esDocumentoNumerico } from '../../../domain/reglas/patrones';
import { DocumentoDirectiva } from '../../../shared/directivas/documento.directive';
import { RestriccionEntradaDirectiva } from '../../../shared/directivas/restriccion-entrada.directive';
import { IconoComponente } from '../../../shared/iconos/icono';
import { PersonaFormGroup } from '../formularios';

@Component({
  selector: 'app-persona-campos',
  standalone: true,
  imports: [ReactiveFormsModule, DocumentoDirectiva, RestriccionEntradaDirectiva, IconoComponente],
  templateUrl: './persona-campos.html',
  styleUrl: './persona-campos.scss',
})
export class PersonaCamposComponent {
  readonly grupo = input.required<PersonaFormGroup>();
  readonly ciudades = input.required<Ciudad[]>();
  readonly prefijo = input.required<string>();

  readonly tiposDocumento = TIPOS_DOCUMENTO;
  readonly etiquetasDocumento = ETIQUETAS_DOCUMENTO;

  constructor() {
    effect((onCleanup) => {
      const grupo = this.grupo();
      const documento = grupo.controls.numeroDocumento;
      const suscripcion = grupo.controls.tipoDocumento.valueChanges.subscribe(() => {
        documento.updateValueAndValidity({ emitEvent: false });
      });

      onCleanup(() => suscripcion.unsubscribe());
    });
  }

  mostrarError(control: AbstractControl | null): boolean {
    return !!control && control.invalid && control.touched;
  }

  esNumericoActual(): boolean {
    return esDocumentoNumerico(this.grupo().controls.tipoDocumento.value);
  }

  ayudaDocumento(): string {
    return this.esNumericoActual()
      ? 'Solo números, entre 5 y 15 dígitos.'
      : 'Letras y números, entre 5 y 15 caracteres.';
  }

  mensajeDocumentoInvalido(): string {
    const tipo: TipoDocumento = this.grupo().controls.tipoDocumento.value;
    if (tipo === 'CC') {
      return 'La cédula debe contener solo números (entre 5 y 15 dígitos).';
    }
    if (tipo === 'NIT') {
      return 'El NIT debe contener solo números (entre 5 y 15 dígitos).';
    }
    return `El documento ${tipo} debe ser alfanumérico (entre 5 y 15 caracteres).`;
  }
}
