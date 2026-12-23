import { Directive, ElementRef, inject } from '@angular/core';
import {
  sanitizarAlfanumerico,
  sanitizarDecimal,
  sanitizarDireccion,
  sanitizarEntero,
  sanitizarLetras,
  sanitizarNumeros,
} from '../../domain/reglas/sanitizacion';

@Directive({
  selector:
    'input[appSoloLetras], input[appSoloNumeros], input[appSoloAlfanumerico], input[appSoloDireccion], input[appDecimal], input[appEntero]',
  standalone: true,
  host: {
    '(input)': 'alEscribir()',
  },
})
export class RestriccionEntradaDirectiva {
  private readonly elemento = inject(ElementRef) as ElementRef<HTMLInputElement>;

  alEscribir(): void {
    const input = this.elemento.nativeElement;
    const max = input.maxLength > 0 ? input.maxLength : undefined;
    let limpio = input.value;

    if (input.hasAttribute('appSoloLetras')) {
      limpio = sanitizarLetras(limpio, max ?? 60);
    } else if (input.hasAttribute('appSoloAlfanumerico')) {
      limpio = sanitizarAlfanumerico(limpio, max ?? 15);
    } else if (input.hasAttribute('appSoloNumeros')) {
      limpio = sanitizarNumeros(limpio, max ?? 15);
    } else if (input.hasAttribute('appSoloDireccion')) {
      limpio = sanitizarDireccion(limpio, max ?? 120);
    } else if (input.hasAttribute('appDecimal')) {
      limpio = sanitizarDecimal(limpio).slice(0, max ?? 18);
    } else if (input.hasAttribute('appEntero')) {
      limpio = sanitizarEntero(limpio, max ?? 12);
    }

    this.aplicar(input, limpio);
  }

  private aplicar(input: HTMLInputElement, limpio: string): void {
    if (input.value === limpio) {
      return;
    }

    const inicio = input.selectionStart ?? input.value.length;
    const longitudAnterior = input.value.length;
    const eliminadosAntes = Math.max(0, longitudAnterior - limpio.length);

    input.value = limpio;

    try {
      const nuevaPosicion = Math.max(0, Math.min(limpio.length, inicio - eliminadosAntes));
      input.setSelectionRange(nuevaPosicion, nuevaPosicion);
    } catch {
      // Algunos tipos de input no permiten manipular la selección.
    }

    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
}
