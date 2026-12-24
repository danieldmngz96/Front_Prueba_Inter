import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthStore } from '../../../application/auth/auth.store';
import { TemaService } from '../../../application/tema/tema.service';
import { ApiError } from '../../../infrastructure/http/api-error';
import { AuthApi } from '../../../infrastructure/http/auth.api';
import { IconoComponente } from '../../../shared/iconos/icono';
import { MarcaComponente } from '../../../shared/marca/marca';
import { ToastService } from '../../../shared/toasts/toast.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [ReactiveFormsModule, IconoComponente, MarcaComponente],
  templateUrl: './login-page.html',
  styleUrl: './login-page.scss',
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly authApi = inject(AuthApi);
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  readonly tema = inject(TemaService);

  readonly cargando = signal(false);
  readonly mostrarPassword = signal(false);
  readonly errorCredenciales = signal<string | null>(null);
  readonly sesionExpirada = this.route.snapshot.queryParamMap.get('motivo') === 'expirada';
  readonly anioActual = new Date().getFullYear();

  readonly formulario = this.fb.nonNullable.group({
    usuario: ['operador', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
    password: ['Operador2026*', [Validators.required]],
  });

  ingresar(): void {
    if (this.cargando()) {
      return;
    }

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { usuario, password } = this.formulario.getRawValue();
    const usuarioLimpio = usuario.trim().toLowerCase();

    if (!usuarioLimpio) {
      this.formulario.controls.usuario.setErrors({ required: true });
      this.formulario.controls.usuario.markAsTouched();
      return;
    }

    this.cargando.set(true);
    this.errorCredenciales.set(null);

    this.authApi.login({ usuario: usuarioLimpio, password }).subscribe({
      next: (sesion) => {
        this.cargando.set(false);
        this.auth.iniciarSesion(sesion);
        this.toast.exito(`Bienvenido, ${sesion.usuario.nombreCompleto}.`, 'Sesión iniciada');
        void this.router.navigateByUrl(this.destino(), { replaceUrl: true });
      },
      error: (error: unknown) => {
        this.cargando.set(false);
        const apiError = error instanceof ApiError ? error : null;

        if (apiError?.status === 401) {
          this.errorCredenciales.set(
            'Usuario o contraseña incorrectos. Verifica tus datos e inténtalo nuevamente.',
          );
        } else {
          this.errorCredenciales.set(
            apiError?.message ?? 'No fue posible iniciar sesión. Inténtalo nuevamente.',
          );
        }
      },
    });
  }

  alternarPassword(): void {
    this.mostrarPassword.update((visible) => !visible);
  }

  usarCredencialesDemo(): void {
    this.formulario.setValue({
      usuario: 'operador',
      password: 'Operador2026*',
    });
    this.errorCredenciales.set(null);
  }

  mostrarError(campo: 'usuario' | 'password'): boolean {
    const control = this.formulario.controls[campo];
    return control.invalid && control.touched;
  }

  private destino(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//')) {
      return returnUrl;
    }

    return '/envios/nuevo';
  }
}
