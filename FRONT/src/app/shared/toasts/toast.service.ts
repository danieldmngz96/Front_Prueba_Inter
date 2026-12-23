import { Injectable, signal } from '@angular/core';
import { IconoNombre } from '../iconos/icono';

export type TipoToast = 'exito' | 'error' | 'info' | 'aviso';

export interface Toast {
  id: number;
  tipo: TipoToast;
  titulo: string;
  mensaje: string;
  icono: IconoNombre;
}

const ICONOS: Record<TipoToast, IconoNombre> = {
  exito: 'check',
  error: 'alert',
  info: 'info',
  aviso: 'alert',
};

@Injectable({ providedIn: 'root' })
export class ToastService {
  private siguienteId = 0;
  private readonly _toasts = signal<Toast[]>([]);

  readonly toasts = this._toasts.asReadonly();

  exito(mensaje: string, titulo = 'Operación exitosa'): void {
    this.mostrar('exito', titulo, mensaje);
  }

  error(mensaje: string, titulo = 'Algo salió mal'): void {
    this.mostrar('error', titulo, mensaje);
  }

  info(mensaje: string, titulo = 'Información'): void {
    this.mostrar('info', titulo, mensaje);
  }

  aviso(mensaje: string, titulo = 'Atención'): void {
    this.mostrar('aviso', titulo, mensaje);
  }

  cerrar(id: number): void {
    this._toasts.update((actuales) => actuales.filter((toast) => toast.id !== id));
  }

  private mostrar(tipo: TipoToast, titulo: string, mensaje: string): void {
    const id = ++this.siguienteId;
    const toast: Toast = { id, tipo, titulo, mensaje, icono: ICONOS[tipo] };

    this._toasts.update((actuales) => [...actuales.slice(-3), toast]);

    const duracion = tipo === 'error' ? 7000 : 4800;
    setTimeout(() => this.cerrar(id), duracion);
  }
}
