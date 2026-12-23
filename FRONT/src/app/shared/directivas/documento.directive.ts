import { Directive, ElementRef, Input, inject } from '@angular/core';
import { TipoDocumento } from '../../domain/modelos/envio.model';
import { sanitizarDocumento } from '../../domain/reglas/sanitizacion';

@Directive({
  selector: 'input[appDocumento]',
  standalone: true,
  host: {
    '(input)': 'alEscribir()',
  },
})
export class DocumentoDirectiva {
  private readonly elemento = inject(ElementRef) as ElementRef<HTMLInputElement>;
  private tipoDocumento: TipoDocumento = 'CC';

  @Input('appDocumento')
  set tipo(valor: TipoDocumento) {
    this.tipoDocumento = valor;
    this.aplicarValorActual();
  }

  alEscribir(): void {
    const input = this.elemento.nativeElement;
    this.aplicar(input, sanitizarDocumento(input.value, this.tipoDocumento));
  }

  private aplicarValorActual(): void {
    const input = this.elemento.nativeElement;
    if (!input.value) {
      return;
    }

    this.aplicar(input, sanitizarDocumento(input.value, this.tipoDocumento));
  }

  private aplicar(input: HTMLInputElement, limpio: string): void {
    if (input.value === limpio) {
      return;
    }

    input.value = limpio;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
}
