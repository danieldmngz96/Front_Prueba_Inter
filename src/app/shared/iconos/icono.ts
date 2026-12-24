import { Component, input } from '@angular/core';

export type IconoNombre =
  | 'truck'
  | 'package'
  | 'receipt'
  | 'chart'
  | 'logout'
  | 'user'
  | 'eye'
  | 'eye-off'
  | 'lock'
  | 'arrow-right'
  | 'arrow-left'
  | 'search'
  | 'printer'
  | 'file'
  | 'check'
  | 'alert'
  | 'x'
  | 'info'
  | 'map-pin'
  | 'scale'
  | 'card'
  | 'shield'
  | 'clock'
  | 'refresh'
  | 'bolt'
  | 'sparkles'
  | 'box'
  | 'clipboard'
  | 'sol'
  | 'luna';

export type IconoTamano = 'sm' | 'md' | 'lg' | 'xl';

@Component({
  selector: 'app-icono',
  standalone: true,
  template: `
    <svg
      class="icono"
      [class.icono--sm]="tamano() === 'sm'"
      [class.icono--lg]="tamano() === 'lg'"
      [class.icono--xl]="tamano() === 'xl'"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
      [attr.aria-hidden]="etiqueta() ? null : 'true'"
      [attr.aria-label]="etiqueta() || null"
      [attr.role]="etiqueta() ? 'img' : null"
    >
      <use [attr.href]="'#i-' + nombre()"></use>
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      line-height: 0;
      flex: none;
    }

    .icono {
      width: 1.2rem;
      height: 1.2rem;
      display: block;
    }

    .icono--sm {
      width: 0.98rem;
      height: 0.98rem;
    }

    .icono--lg {
      width: 1.55rem;
      height: 1.55rem;
    }

    .icono--xl {
      width: 2.15rem;
      height: 2.15rem;
    }
  `,
})
export class IconoComponente {
  readonly nombre = input.required<IconoNombre>();
  readonly tamano = input<IconoTamano>('md');
  readonly etiqueta = input('');
}
