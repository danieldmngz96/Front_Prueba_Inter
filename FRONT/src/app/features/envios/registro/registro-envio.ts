import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { calcularLiquidacion, redondearAlejadoDeCero } from '../../../domain/calculadora/liquidacion';
import { Ciudad, ConfiguracionTarifaria } from '../../../domain/modelos/catalogo.model';
import { Envio, PersonaSolicitud, RegistrarEnvioSolicitud } from '../../../domain/modelos/envio.model';
import { aNumero } from '../../../domain/reglas/sanitizacion';
import { ApiError } from '../../../infrastructure/http/api-error';
import { CatalogoApi } from '../../../infrastructure/http/catalogo.api';
import { EnviosApi } from '../../../infrastructure/http/envios.api';
import { IconoComponente } from '../../../shared/iconos/icono';
import { RestriccionEntradaDirectiva } from '../../../shared/directivas/restriccion-entrada.directive';
import { formatearCop, formatearNumero, formatearPorcentaje } from '../../../shared/formato';
import { ToastService } from '../../../shared/toasts/toast.service';
import {
  ClaveEjemploPaquete,
  RegistroEnvioFormGroup,
  VALORES_PAQUETE_EJEMPLO,
  ValoresPersonaFormulario,
  crearPaqueteFormulario,
  crearPersonaFormulario,
} from '../formularios';
import { PersonaCamposComponent } from '../persona-campos/persona-campos';

interface EjemploPaquete {
  clave: ClaveEjemploPaquete;
  titulo: string;
  descripcion: string;
}

@Component({
  selector: 'app-registro-envio',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    PersonaCamposComponent,
    IconoComponente,
    RestriccionEntradaDirectiva,
  ],
  templateUrl: './registro-envio.html',
  styleUrl: './registro-envio.scss',
})
export class RegistroEnvioPage {
  private readonly fb = inject(FormBuilder);
  private readonly catalogoApi = inject(CatalogoApi);
  private readonly enviosApi = inject(EnviosApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly formatearCop = formatearCop;
  readonly formatearNumero = formatearNumero;
  readonly formatearPorcentaje = formatearPorcentaje;

  readonly cargando = signal(true);
  readonly errorCarga = signal<string | null>(null);
  readonly enviando = signal(false);
  readonly errorEnvio = signal<string | null>(null);
  readonly erroresServidor = signal<{ campo: string; mensajes: string[] }[]>([]);
  readonly intentado = signal(false);

  readonly configuracion = signal<ConfiguracionTarifaria | null>(null);
  readonly ciudades = signal<Ciudad[]>([]);

  readonly ejemplos: readonly EjemploPaquete[] = [
    { clave: 'primero', titulo: '4 kg · $80.000', descripcion: 'Escenario base' },
    { clave: 'segundo', titulo: '8 kg · $600.000', descripcion: 'Tramo medio' },
    { clave: 'tercero', titulo: '15 kg · $1.200.000', descripcion: 'Tramo alto' },
  ];

  readonly formulario: RegistroEnvioFormGroup = this.fb.group({
    remitente: crearPersonaFormulario(this.fb),
    destinatario: crearPersonaFormulario(this.fb),
    paquete: crearPaqueteFormulario(this.fb),
  });

  readonly valores = signal(this.formulario.getRawValue());

  readonly ciudadesOrdenadas = computed(() =>
    [...this.ciudades()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es-CO')),
  );

  readonly calculo = computed(() => {
    const configuracion = this.configuracion();
    if (!configuracion) {
      return null;
    }

    const paquete = this.valores().paquete;

    return calcularLiquidacion(
      {
        largo: aNumero(paquete.largo),
        ancho: aNumero(paquete.ancho),
        alto: aNumero(paquete.alto),
        peso: aNumero(paquete.peso),
        valorDeclarado: aNumero(paquete.valorDeclarado),
      },
      configuracion,
    );
  });

  readonly porcentajeVolumen = computed(() =>
    Math.min(100, Math.max(0, this.calculo()?.porcentajeVolumen ?? 0)),
  );

  readonly porcentajeTope = computed(() =>
    Math.min(100, Math.max(0, this.calculo()?.porcentajeTope ?? 0)),
  );

  readonly valorDeclaradoActual = computed(() => {
    const valor = aNumero(this.valores().paquete.valorDeclarado);
    return valor !== null && valor > 0 ? valor : null;
  });

  readonly kilogramosAdicionales = computed(
    () => this.calculo()?.liquidacion?.kilogramosAdicionales ?? 0,
  );

  readonly valorKgAdicionales = computed(() => {
    const liquidacion = this.calculo()?.liquidacion;
    const configuracion = this.configuracion();
    if (!liquidacion || !configuracion) {
      return null;
    }

    return redondearAlejadoDeCero(liquidacion.valorBruto - configuracion.tarifaBase, 2);
  });

  readonly ciudadRemitente = computed(
    () => this.ciudades().find((ciudad) => ciudad.id === this.valores().remitente.ciudadId) ?? null,
  );

  readonly ciudadDestinatario = computed(
    () =>
      this.ciudades().find((ciudad) => ciudad.id === this.valores().destinatario.ciudadId) ?? null,
  );

  readonly puedeRegistrar = computed(() => {
    this.valores();
    const calculo = this.calculo();

    return (
      !this.cargando() &&
      !this.enviando() &&
      this.formulario.valid &&
      !!calculo &&
      calculo.completo &&
      !calculo.bloqueado
    );
  });

  readonly motivoDeshabilitado = computed<string | null>(() => {
    this.valores();
    const calculo = this.calculo();

    if (this.enviando()) {
      return null;
    }

    if (!calculo || !calculo.completo) {
      return 'Completa los datos del paquete para continuar.';
    }

    if (calculo.bloqueado) {
      return 'Corrige las alertas del paquete para continuar.';
    }

    if (!this.formulario.valid) {
      return 'Completa los campos obligatorios marcados.';
    }

    return null;
  });

  constructor() {
    this.formulario.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.valores.set(this.formulario.getRawValue());
      if (this.errorEnvio()) {
        this.errorEnvio.set(null);
        this.erroresServidor.set([]);
      }
    });

    this.cargarDatos();
  }

  cargarDatos(): void {
    this.cargando.set(true);
    this.errorCarga.set(null);

    forkJoin({
      configuracion: this.catalogoApi.obtenerConfiguracion(),
      ciudades: this.catalogoApi.listarCiudades(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ configuracion, ciudades }) => {
          this.configuracion.set(configuracion);
          this.ciudades.set(ciudades);
          this.cargando.set(false);
        },
        error: (error: unknown) => {
          this.errorCarga.set(
            error instanceof ApiError
              ? error.message
              : 'No fue posible cargar las tarifas y ciudades. Verifica que la API esté disponible.',
          );
          this.cargando.set(false);
        },
      });
  }

  aplicarEjemplo(clave: ClaveEjemploPaquete): void {
    const ejemplo = VALORES_PAQUETE_EJEMPLO[clave];
    this.formulario.controls.paquete.setValue({
      largo: ejemplo.largo,
      ancho: ejemplo.ancho,
      alto: ejemplo.alto,
      peso: ejemplo.peso,
      valorDeclarado: ejemplo.valorDeclarado,
    });
    this.formulario.controls.paquete.markAllAsTouched();
    this.formulario.controls.paquete.markAsDirty();
  }

  reiniciar(): void {
    if (this.enviando()) {
      return;
    }

    this.formulario.reset();
    this.intentado.set(false);
    this.errorEnvio.set(null);
    this.erroresServidor.set([]);
    this.valores.set(this.formulario.getRawValue());
  }

  mostrarError(control: AbstractControl | null): boolean {
    return !!control && control.invalid && (control.touched || this.intentado());
  }

  registrar(): void {
    if (this.enviando()) {
      return;
    }

    this.intentado.set(true);
    this.formulario.markAllAsTouched();

    const calculo = this.calculo();
    if (!this.formulario.valid || !calculo || !calculo.completo || calculo.bloqueado) {
      return;
    }

    this.enviando.set(true);
    this.errorEnvio.set(null);
    this.erroresServidor.set([]);

    if (!this.puedeRegistrar()) {
      this.enviando.set(false);
      return;
    }

    this.enviosApi
      .registrar(this.construirSolicitud())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (envio: Envio) => {
          this.toast.exito(
            `La remesa #${envio.numeroRemesa} quedó registrada y liquidada correctamente.`,
            'Envío registrado',
          );
          void this.router.navigate(['/envios/confirmacion', envio.numeroRemesa], {
            state: { envio },
          });
        },
        error: (error: unknown) => {
          this.enviando.set(false);
          const apiError = error instanceof ApiError ? error : null;
          this.errorEnvio.set(
            apiError?.message ?? 'No fue posible registrar el envío. Inténtalo nuevamente.',
          );
          this.erroresServidor.set(apiError?.errores ?? []);
        },
      });
  }

  private construirSolicitud(): RegistrarEnvioSolicitud {
    const valores = this.formulario.getRawValue();
    const paquete = valores.paquete;

    return {
      remitente: this.mapearPersona(valores.remitente),
      destinatario: this.mapearPersona(valores.destinatario),
      paquete: {
        largo: aNumero(paquete.largo) ?? 0,
        ancho: aNumero(paquete.ancho) ?? 0,
        alto: aNumero(paquete.alto) ?? 0,
        peso: aNumero(paquete.peso) ?? 0,
        valorDeclarado: aNumero(paquete.valorDeclarado) ?? 0,
      },
    };
  }

  private mapearPersona(valores: ValoresPersonaFormulario): PersonaSolicitud {
    return {
      tipoDocumento: valores.tipoDocumento,
      numeroDocumento: valores.numeroDocumento.trim(),
      primerNombre: valores.primerNombre.trim(),
      segundoNombre: valores.segundoNombre.trim() || null,
      primerApellido: valores.primerApellido.trim(),
      segundoApellido: valores.segundoApellido.trim() || null,
      ciudadId: valores.ciudadId ?? 0,
      direccion: valores.direccion.replace(/\s+/g, ' ').trim(),
      telefono: valores.telefono.trim(),
    };
  }
}
