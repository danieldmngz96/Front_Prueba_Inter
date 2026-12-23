export const TIPOS_DOCUMENTO = ['CC', 'CE', 'NIT', 'Pasaporte'] as const;

export type TipoDocumento = (typeof TIPOS_DOCUMENTO)[number];

export const ETIQUETAS_DOCUMENTO: Record<TipoDocumento, string> = {
  CC: 'Cédula de ciudadanía',
  CE: 'Cédula de extranjería',
  NIT: 'NIT',
  Pasaporte: 'Pasaporte',
};

export interface PersonaSolicitud {
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  primerNombre: string;
  segundoNombre: string | null;
  primerApellido: string;
  segundoApellido: string | null;
  ciudadId: number;
  direccion: string;
  telefono: string;
}

export interface PaqueteSolicitud {
  largo: number;
  ancho: number;
  alto: number;
  peso: number;
  valorDeclarado: number;
}

export interface RegistrarEnvioSolicitud {
  remitente: PersonaSolicitud;
  destinatario: PersonaSolicitud;
  paquete: PaqueteSolicitud;
}

export interface PersonaDetalle {
  tipoDocumento: TipoDocumento;
  numeroDocumento: string;
  primerNombre: string;
  segundoNombre: string | null;
  primerApellido: string;
  segundoApellido: string | null;
  ciudadId: number;
  ciudad: string;
  departamento: string;
  direccion: string;
  telefono: string;
}

export interface PaqueteDetalle {
  largo: number;
  ancho: number;
  alto: number;
  volumenM3: number;
  pesoKg: number;
  valorDeclarado: number;
}

export interface Liquidacion {
  valorBruto: number;
  porcentajeRecargo: number;
  cargoValorDeclarado: number;
  subtotal: number;
  tasaIvaPorcentaje: number;
  iva: number;
  totalPagar: number;
}

export interface Envio {
  numeroRemesa: number;
  fechaCreacionUtc: string;
  usuarioCreacion: string;
  remitente: PersonaDetalle;
  destinatario: PersonaDetalle;
  paquete: PaqueteDetalle;
  liquidacion: Liquidacion;
}

export type TipoDocumentoImpresion = 'guia' | 'factura';
