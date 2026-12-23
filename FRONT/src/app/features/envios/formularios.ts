import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { TipoDocumento } from '../../domain/modelos/envio.model';
import { esNumeroDocumentoValido, PATRONES } from '../../domain/reglas/patrones';
import { aNumero } from '../../domain/reglas/sanitizacion';

export interface PersonaFormulario {
  tipoDocumento: FormControl<TipoDocumento>;
  numeroDocumento: FormControl<string>;
  primerNombre: FormControl<string>;
  segundoNombre: FormControl<string>;
  primerApellido: FormControl<string>;
  segundoApellido: FormControl<string>;
  ciudadId: FormControl<number | null>;
  direccion: FormControl<string>;
  telefono: FormControl<string>;
}

export type PersonaFormGroup = FormGroup<PersonaFormulario>;

export interface ValoresPersonaFormulario {
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  primerNombre: string;
  segundoNombre: string;
  primerApellido: string;
  segundoApellido: string;
  ciudadId: number | null;
  direccion: string;
  telefono: string;
}

export interface PaqueteFormulario {
  largo: FormControl<string>;
  ancho: FormControl<string>;
  alto: FormControl<string>;
  peso: FormControl<string>;
  valorDeclarado: FormControl<string>;
}

export type PaqueteFormGroup = FormGroup<PaqueteFormulario>;

export interface RegistroEnvioFormulario {
  remitente: PersonaFormGroup;
  destinatario: PersonaFormGroup;
  paquete: PaqueteFormGroup;
}

export type RegistroEnvioFormGroup = FormGroup<RegistroEnvioFormulario>;

export const VALORES_PAQUETE_EJEMPLO = {
  primero: {
    largo: '0.4',
    ancho: '0.3',
    alto: '0.2',
    peso: '4',
    valorDeclarado: '80000',
  },
  segundo: {
    largo: '0.5',
    ancho: '0.5',
    alto: '0.4',
    peso: '8',
    valorDeclarado: '600000',
  },
  tercero: {
    largo: '1.0',
    ancho: '1.0',
    alto: '1.0',
    peso: '15',
    valorDeclarado: '1200000',
  },
} as const;

export type ClaveEjemploPaquete = keyof typeof VALORES_PAQUETE_EJEMPLO;

export const documentoValidador: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const valor = typeof control.value === 'string' ? control.value : '';
  if (!valor) {
    return null;
  }

  const tipo = (control.parent?.get('tipoDocumento')?.value ?? 'CC') as TipoDocumento;
  return esNumeroDocumentoValido(tipo, valor) ? null : { documentoInvalido: true };
};

export const decimalPositivoValidador: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const valor = control.value;
  if (valor === null || valor === undefined || valor === '') {
    return null;
  }

  const numero = aNumero(valor as string | number);
  return numero !== null && Number.isFinite(numero) && numero > 0
    ? null
    : { numeroPositivo: true };
};

export const enteroPositivoValidador: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const valor = typeof control.value === 'string' ? control.value.trim() : control.value;
  if (valor === null || valor === undefined || valor === '') {
    return null;
  }

  if (typeof valor !== 'string' || !/^\d+$/.test(valor)) {
    return { enteroPositivo: true };
  }

  const numero = Number(valor);
  return Number.isSafeInteger(numero) && numero > 0 ? null : { enteroPositivo: true };
};

export function crearPersonaFormulario(fb: FormBuilder): PersonaFormGroup {
  return fb.group({
    tipoDocumento: fb.nonNullable.control<TipoDocumento>('CC', {
      validators: [Validators.required],
    }),
    numeroDocumento: fb.nonNullable.control('', {
      validators: [Validators.required, documentoValidador],
    }),
    primerNombre: fb.nonNullable.control('', {
      validators: [Validators.required, Validators.pattern(PATRONES.soloLetras)],
    }),
    segundoNombre: fb.nonNullable.control('', {
      validators: [Validators.pattern(PATRONES.soloLetras)],
    }),
    primerApellido: fb.nonNullable.control('', {
      validators: [Validators.required, Validators.pattern(PATRONES.soloLetras)],
    }),
    segundoApellido: fb.nonNullable.control('', {
      validators: [Validators.pattern(PATRONES.soloLetras)],
    }),
    ciudadId: fb.control<number | null>(null, {
      validators: [Validators.required, Validators.min(1)],
    }),
    direccion: fb.nonNullable.control('', {
      validators: [Validators.required, Validators.pattern(PATRONES.direccion)],
    }),
    telefono: fb.nonNullable.control('', {
      validators: [Validators.required, Validators.pattern(PATRONES.telefono)],
    }),
  });
}

export function crearPaqueteFormulario(fb: FormBuilder): PaqueteFormGroup {
  const validadoresDecimales = [Validators.required, decimalPositivoValidador];

  return fb.group({
    largo: fb.nonNullable.control('', { validators: validadoresDecimales }),
    ancho: fb.nonNullable.control('', { validators: validadoresDecimales }),
    alto: fb.nonNullable.control('', { validators: validadoresDecimales }),
    peso: fb.nonNullable.control('', { validators: validadoresDecimales }),
    valorDeclarado: fb.nonNullable.control('', {
      validators: [Validators.required, enteroPositivoValidador],
    }),
  });
}
