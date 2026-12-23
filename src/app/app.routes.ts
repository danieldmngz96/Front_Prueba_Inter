import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './application/auth/auth.guards';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Iniciar sesión · Pulso Logístico',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/login-page/login-page').then((m) => m.LoginPage),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./features/shell/shell').then((m) => m.ShellComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'envios/nuevo',
      },
      {
        path: 'envios/nuevo',
        title: 'Registrar envío · Pulso Logístico',
        loadComponent: () =>
          import('./features/envios/registro/registro-envio').then((m) => m.RegistroEnvioPage),
      },
      {
        path: 'envios/confirmacion/:numeroRemesa',
        title: 'Envío registrado · Pulso Logístico',
        loadComponent: () =>
          import('./features/envios/confirmacion/confirmacion').then(
            (m) => m.ConfirmacionPage,
          ),
      },
      {
        path: 'reporte',
        title: 'Reporte de ventas · Pulso Logístico',
        loadComponent: () =>
          import('./features/reporte/reporte').then((m) => m.ReportePage),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
