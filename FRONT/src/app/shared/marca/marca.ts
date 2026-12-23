import { Component, input } from '@angular/core';

@Component({
  selector: 'app-marca',
  standalone: true,
  template: `
    <span class="marca" [class.marca--compacta]="compacta()">
      <span class="marca__simbolo" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="38" height="38">
          <rect width="64" height="64" rx="16" fill="#0b1424" />
          <rect x="1" y="1" width="62" height="62" rx="15" fill="none" stroke="#d8ff4f" stroke-opacity=".38" />
          <path
            d="M10 34h12l5-15 8 28 6-19 4 6h9"
            fill="none"
            stroke="#d8ff4f"
            stroke-width="5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </span>
      <span class="marca__texto">
        <strong>PULSO</strong>
        <small>LOGÍSTICO</small>
      </span>
    </span>
  `,
  styles: `
    :host {
      display: inline-flex;
    }

    .marca {
      display: inline-flex;
      align-items: center;
      gap: 0.68rem;
      line-height: 1;
      color: var(--texto);
    }

    .marca__simbolo {
      display: inline-flex;
      filter: drop-shadow(0 8px 18px rgba(216, 255, 79, 0.14));
    }

    .marca__texto {
      display: flex;
      flex-direction: column;
    }

    .marca__texto strong {
      font-family: var(--fuente-display);
      font-size: 1.28rem;
      font-weight: 800;
      letter-spacing: -0.04em;
    }

    .marca__texto small {
      margin-top: 0.19rem;
      color: var(--muted);
      font-size: 0.51rem;
      font-weight: 800;
      letter-spacing: 0.29em;
    }

    .marca--compacta .marca__simbolo svg {
      width: 32px;
      height: 32px;
    }

    .marca--compacta .marca__texto strong {
      font-size: 1.08rem;
    }
  `,
})
export class MarcaComponente {
  readonly compacta = input(false);
}
