import { Injectable, computed, signal } from '@angular/core';

export type Tema = 'oscuro' | 'claro';

const CLAVE_TEMA = 'pulso.logistico.tema';

function leerTema(): Tema {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(CLAVE_TEMA) === 'claro'
      ? 'claro'
      : 'oscuro';
  } catch {
    return 'oscuro';
  }
}

@Injectable({ providedIn: 'root' })
export class TemaService {
  private readonly _tema = signal<Tema>(leerTema());
  readonly tema = this._tema.asReadonly();
  readonly esClaro = computed(() => this._tema() === 'claro');

  constructor() {
    this.aplicar(this._tema());
  }

  alternar(): void {
    this.cambiar(this._tema() === 'oscuro' ? 'claro' : 'oscuro');
  }

  cambiar(tema: Tema): void {
    this._tema.set(tema);
    try {
      localStorage.setItem(CLAVE_TEMA, tema);
    } catch {
      // Sin almacenamiento disponible el tema sigue activo en memoria.
    }
    this.aplicar(tema);
  }

  private aplicar(tema: Tema): void {
    const raiz = document.documentElement;

    if (tema === 'claro') {
      raiz.dataset['tema'] = 'claro';
    } else {
      delete raiz.dataset['tema'];
    }

    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', tema === 'claro' ? '#edf2f8' : '#070b12');
  }
}
