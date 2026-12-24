import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthStore } from '../../application/auth/auth.store';
import { TemaService } from '../../application/tema/tema.service';
import { IconoComponente } from '../../shared/iconos/icono';
import { iniciales } from '../../shared/formato';
import { MarcaComponente } from '../../shared/marca/marca';
import { ToastService } from '../../shared/toasts/toast.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconoComponente, MarcaComponente],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class ShellComponent {
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  readonly tema = inject(TemaService);

  readonly usuario = this.auth.usuario;
  readonly nombre = computed(() => this.usuario()?.nombreCompleto ?? 'Operador logístico');
  readonly rol = computed(() => this.usuario()?.rol ?? 'Operador');
  readonly iniciales = computed(() => iniciales(this.nombre()));

  cerrarSesion(): void {
    this.auth.cerrarSesion('manual');
    this.toast.info('Tu sesión se cerró correctamente.', 'Hasta pronto');
    void this.router.navigate(['/login'], { replaceUrl: true });
  }
}
