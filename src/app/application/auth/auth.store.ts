import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Sesion } from '../../domain/modelos/sesion.model';

export type MotivoCierreSesion = 'manual' | 'expirada';

const CLAVE_SESION = 'pulso.logistico.sesion.v1';

function obtenerAlmacenamiento(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function esSesionValida(valor: unknown): valor is Sesion {
  if (typeof valor !== 'object' || valor === null) {
    return false;
  }

  const candidato = valor as Partial<Sesion>;
  const usuario = candidato.usuario;

  return (
    typeof candidato.token === 'string' &&
    candidato.token.length > 0 &&
    typeof candidato.expiraEnUtc === 'string' &&
    !Number.isNaN(new Date(candidato.expiraEnUtc).getTime()) &&
    typeof usuario === 'object' &&
    usuario !== null &&
    typeof usuario.usuario === 'string' &&
    typeof usuario.nombreCompleto === 'string' &&
    typeof usuario.rol === 'string'
  );
}

function leerSesion(): Sesion | null {
  const almacenamiento = obtenerAlmacenamiento();
  if (!almacenamiento) {
    return null;
  }

  const crudo = almacenamiento.getItem(CLAVE_SESION);
  if (!crudo) {
    return null;
  }

  try {
    const valor: unknown = JSON.parse(crudo);
    if (!esSesionValida(valor)) {
      almacenamiento.removeItem(CLAVE_SESION);
      return null;
    }

    if (new Date(valor.expiraEnUtc).getTime() <= Date.now()) {
      almacenamiento.removeItem(CLAVE_SESION);
      return null;
    }

    return valor;
  } catch {
    almacenamiento.removeItem(CLAVE_SESION);
    return null;
  }
}

function guardarSesion(sesion: Sesion): void {
  try {
    obtenerAlmacenamiento()?.setItem(CLAVE_SESION, JSON.stringify(sesion));
  } catch {
    // Si el almacenamiento no está disponible, la sesión sigue viva en memoria.
  }
}

function eliminarSesion(): void {
  try {
    obtenerAlmacenamiento()?.removeItem(CLAVE_SESION);
  } catch {
    // Sin almacenamiento disponible no hay nada que limpiar.
  }
}

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly router = inject(Router);
  private readonly _sesion = signal<Sesion | null>(leerSesion());
  private readonly _motivoCierre = signal<MotivoCierreSesion | null>(null);
  private temporizador: ReturnType<typeof setTimeout> | null = null;

  readonly sesion = this._sesion.asReadonly();
  readonly motivoCierre = this._motivoCierre.asReadonly();
  readonly estaAutenticado = computed(() => this._sesion() !== null);
  readonly usuario = computed(() => this._sesion()?.usuario ?? null);
  readonly token = computed(() => this._sesion()?.token ?? null);

  constructor() {
    this.programarExpiracion(this._sesion());
  }

  iniciarSesion(sesion: Sesion): void {
    guardarSesion(sesion);
    this._motivoCierre.set(null);
    this._sesion.set(sesion);
    this.programarExpiracion(sesion);
  }

  cerrarSesion(motivo: MotivoCierreSesion = 'manual'): void {
    eliminarSesion();
    this.limpiarTemporizador();
    this._motivoCierre.set(motivo);
    this._sesion.set(null);
  }

  private programarExpiracion(sesion: Sesion | null): void {
    this.limpiarTemporizador();
    if (!sesion) {
      return;
    }

    const restante = new Date(sesion.expiraEnUtc).getTime() - Date.now();
    if (restante <= 0) {
      this.expirarSesion();
      return;
    }

    this.temporizador = setTimeout(() => this.expirarSesion(), restante);
  }

  private limpiarTemporizador(): void {
    if (this.temporizador !== null) {
      clearTimeout(this.temporizador);
      this.temporizador = null;
    }
  }

  private expirarSesion(): void {
    eliminarSesion();
    this.limpiarTemporizador();
    this._sesion.set(null);
    this._motivoCierre.set('expirada');

    if (!this.router.url.startsWith('/login')) {
      void this.router.navigate(['/login'], {
        queryParams: { motivo: 'expirada' },
        replaceUrl: true,
      });
    }
  }
}
