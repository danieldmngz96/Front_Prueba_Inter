import { Component, inject } from '@angular/core';
import { IconoComponente } from '../iconos/icono';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toasts',
  standalone: true,
  imports: [IconoComponente],
  template: `
    <div class="toasts" aria-live="polite" aria-atomic="false">
      @for (toast of toasts(); track toast.id) {
        <article class="toast" [class.toast--error]="toast.tipo === 'error'" [class.toast--exito]="toast.tipo === 'exito'" [class.toast--info]="toast.tipo === 'info'" [class.toast--aviso]="toast.tipo === 'aviso'" role="status">
          <span class="toast__icono">
            <app-icono [nombre]="toast.icono" tamano="sm" />
          </span>
          <div class="toast__texto">
            <strong>{{ toast.titulo }}</strong>
            <p>{{ toast.mensaje }}</p>
          </div>
          <button type="button" class="toast__cerrar" aria-label="Cerrar notificación" (click)="cerrar(toast.id)">
            <app-icono nombre="x" tamano="sm" />
          </button>
        </article>
      }
    </div>
  `,
  styles: `
    .toasts {
      position: fixed;
      top: 1.1rem;
      right: 1.1rem;
      z-index: 1200;
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      width: min(380px, calc(100vw - 2rem));
      pointer-events: none;
    }

    .toast {
      display: flex;
      align-items: flex-start;
      gap: 0.75rem;
      padding: 0.85rem 0.85rem 0.85rem 0.95rem;
      border: 1px solid var(--borde);
      border-radius: 16px;
      background: var(--superficie-toast);
      box-shadow: 0 18px 50px rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(16px);
      pointer-events: auto;
      animation: entrar-toast 280ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
    }

    .toast__icono {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.9rem;
      height: 1.9rem;
      flex: none;
      border-radius: 10px;
      color: var(--cian);
      background: rgba(98, 230, 255, 0.12);
    }

    .toast--exito .toast__icono {
      color: var(--lima);
      background: rgba(216, 255, 79, 0.12);
    }

    .toast--error .toast__icono {
      color: var(--rojo-texto);
      background: rgba(255, 95, 109, 0.14);
    }

    .toast--aviso .toast__icono {
      color: var(--naranja-texto);
      background: rgba(255, 122, 61, 0.14);
    }

    .toast--error {
      border-color: rgba(255, 95, 109, 0.35);
    }

    .toast__texto {
      flex: 1;
      min-width: 0;
    }

    .toast__texto strong {
      display: block;
      color: var(--texto);
      font-size: 0.82rem;
      font-weight: 800;
      line-height: 1.35;
    }

    .toast__texto p {
      margin-top: 0.12rem;
      color: var(--texto-suave);
      font-size: 0.78rem;
      line-height: 1.45;
      overflow-wrap: anywhere;
    }

    .toast__cerrar {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.7rem;
      height: 1.7rem;
      flex: none;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--muted);
      cursor: pointer;
    }

    .toast__cerrar:hover {
      color: var(--texto);
      background: var(--brillo-fuerte);
    }

    @keyframes entrar-toast {
      from {
        opacity: 0;
        transform: translateX(18px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }

    @media (max-width: 520px) {
      .toasts {
        top: auto;
        right: 0.75rem;
        bottom: 5.8rem;
        left: 0.75rem;
        width: auto;
      }
    }
  `,
})
export class ToastsComponent {
  private readonly toastService = inject(ToastService);

  readonly toasts = this.toastService.toasts;

  cerrar(id: number): void {
    this.toastService.cerrar(id);
  }
}
