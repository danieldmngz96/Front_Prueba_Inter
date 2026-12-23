import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthStore } from '../../application/auth/auth.store';
import { ToastService } from '../../shared/toasts/toast.service';
import { mapearErrorHttp } from './api-error';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthStore);
  const router = inject(Router);
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => error);
      }

      const apiError = mapearErrorHttp(error);
      const esLogin = req.url.endsWith('/auth/login');

      if (!esLogin) {
        if (apiError.status === 401) {
          const teniaSesion = auth.estaAutenticado();
          auth.cerrarSesion('expirada');

          if (teniaSesion) {
            toast.error('Tu sesión expiró. Inicia sesión nuevamente.', 'Sesión expirada');
          }

          if (!router.url.startsWith('/login')) {
            void router.navigate(['/login'], {
              queryParams: { motivo: 'expirada' },
              replaceUrl: true,
            });
          }
        } else if (apiError.status === 422) {
          toast.error(apiError.message, 'Venta bloqueada');
        } else if (apiError.status !== 400) {
          toast.error(apiError.message);
        }
      }

      return throwError(() => apiError);
    }),
  );
};
