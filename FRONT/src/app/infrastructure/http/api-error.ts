import { HttpErrorResponse } from '@angular/common/http';

export interface ErrorCampo {
  campo: string;
  mensajes: string[];
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly codigo: string | null = null,
    readonly errores: ErrorCampo[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface ProblemDetailsBody {
  type?: unknown;
  title?: unknown;
  status?: unknown;
  detail?: unknown;
  codigo?: unknown;
  errors?: unknown;
}

const MENSAJES_POR_ESTADO: Record<number, string> = {
  0: 'No fue posible conectar con el servidor. Verifica que la API esté disponible en http://localhost:5080.',
  400: 'Los datos enviados no son válidos. Revisa el formulario e inténtalo nuevamente.',
  401: 'Tu sesión no es válida o ha expirado. Inicia sesión nuevamente.',
  403: 'No tienes permisos para realizar esta operación.',
  404: 'No se encontró el recurso solicitado.',
  409: 'La operación entra en conflicto con el estado actual de la información.',
  422: 'La operación no cumple una regla de negocio.',
  500: 'Ocurrió un error inesperado en el servidor. Inténtalo nuevamente en unos minutos.',
};

function textoPlano(valor: unknown): string | null {
  if (typeof valor === 'string') {
    const limpio = valor.trim();
    if (limpio && !limpio.startsWith('<')) {
      return limpio;
    }
  }

  return null;
}

function mapearErrores(valor: unknown): ErrorCampo[] {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) {
    return [];
  }

  return Object.entries(valor as Record<string, unknown>).flatMap(([campo, mensajes]) => {
    if (Array.isArray(mensajes)) {
      const limpios = mensajes
        .map((mensaje) => textoPlano(mensaje))
        .filter((mensaje): mensaje is string => mensaje !== null);
      return limpios.length > 0 ? [{ campo, mensajes: limpios }] : [];
    }

    const mensaje = textoPlano(mensajes);
    return mensaje ? [{ campo, mensajes: [mensaje] }] : [];
  });
}

export function mapearErrorHttp(error: HttpErrorResponse): ApiError {
  const cuerpo =
    typeof error.error === 'object' && error.error !== null
      ? (error.error as ProblemDetailsBody)
      : null;

  const status = error.status === 0 ? 0 : error.status;
  const detalle =
    textoPlano(cuerpo?.detail) ??
    textoPlano(cuerpo?.title) ??
    textoPlano(error.error) ??
    MENSAJES_POR_ESTADO[status] ??
    'No fue posible completar la solicitud.';
  const codigo = textoPlano(cuerpo?.codigo);

  return new ApiError(status, detalle, codigo, mapearErrores(cuerpo?.errors));
}
