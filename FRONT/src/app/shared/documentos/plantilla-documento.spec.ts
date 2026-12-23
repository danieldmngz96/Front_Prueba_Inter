import { describe, expect, it } from 'vitest';
import { Envio } from '../../domain/modelos/envio.model';
import {
  TITULOS_DOCUMENTO,
  escaparHtml,
  generarHtmlDocumento,
} from './plantilla-documento';

const ENVIO: Envio = {
  numeroRemesa: 1000001,
  fechaCreacionUtc: '2026-12-23T15:30:00Z',
  usuarioCreacion: 'operador',
  remitente: {
    tipoDocumento: 'CC',
    numeroDocumento: '12345678',
    primerNombre: 'María',
    segundoNombre: 'Fernanda',
    primerApellido: 'Rodríguez',
    segundoApellido: 'Gómez',
    ciudadId: 1,
    ciudad: 'Bogotá',
    departamento: 'Cundinamarca',
    direccion: 'Carrera 15 # 93 - 40',
    telefono: '3001234567',
  },
  destinatario: {
    tipoDocumento: 'CE',
    numeroDocumento: 'A1234567',
    primerNombre: 'Carlos',
    segundoNombre: null,
    primerApellido: 'Pérez',
    segundoApellido: null,
    ciudadId: 2,
    ciudad: 'Medellín',
    departamento: 'Antioquia',
    direccion: 'Calle 10 # 43A - 20',
    telefono: '3109876543',
  },
  paquete: {
    largo: 0.4,
    ancho: 0.3,
    alto: 0.2,
    volumenM3: 0.024,
    pesoKg: 4,
    valorDeclarado: 80_000,
  },
  liquidacion: {
    valorBruto: 45_000,
    porcentajeRecargo: 1,
    cargoValorDeclarado: 450,
    subtotal: 45_450,
    tasaIvaPorcentaje: 19,
    iva: 8_635.5,
    totalPagar: 54_085.5,
  },
};

describe('escaparHtml', () => {
  it('escapa caracteres especiales de HTML', () => {
    expect(escaparHtml(`<script>alert("x") & 'y'</script>`)).toBe(
      '&lt;script&gt;alert(&quot;x&quot;) &amp; &#39;y&#39;&lt;/script&gt;',
    );
  });
});

describe('generarHtmlDocumento', () => {
  it('genera la guía de remesa con ruta, paquete y liquidación', () => {
    const html = generarHtmlDocumento(ENVIO, 'guia');

    expect(TITULOS_DOCUMENTO.guia).toBe('Guía de remesa');
    expect(html).toContain('Guía de remesa');
    expect(html).toContain('GR-1000001');
    expect(html).toContain('Bogotá');
    expect(html).toContain('Medellín');
    expect(html).toContain('Cundinamarca');
    expect(html).toContain('Antioquia');
    expect(html).toContain('María Fernanda Rodríguez Gómez');
    expect(html).toContain('Cédula de ciudadanía 12345678');
    expect(html).toContain('0,4 × 0,3 × 0,2 m');
    expect(html).toContain('0,024 m³');
    expect(html).toContain('$ 54.085,50');
    expect(html).toContain('@media print');
  });

  it('genera la factura de venta con remitente como cliente, IVA y total', () => {
    const html = generarHtmlDocumento(ENVIO, 'factura');

    expect(TITULOS_DOCUMENTO.factura).toBe('Factura de venta');
    expect(html).toContain('Factura de venta');
    expect(html).toContain('FV-1000001');
    expect(html).toContain('Facturar a');
    expect(html).toContain('María Fernanda Rodríguez Gómez');
    expect(html).toContain('Cédula de ciudadanía 12345678');
    expect(html).toContain('Carlos Pérez');
    expect(html).toContain('19%');
    expect(html).toContain('$ 8.635,50');
    expect(html).toContain('Total a pagar');
    expect(html).toContain('$ 54.085,50');
  });

  it('escapa datos dinámicos para evitar inyección de HTML', () => {
    const envioConHtml: Envio = {
      ...ENVIO,
      remitente: {
        ...ENVIO.remitente,
        primerNombre: '<script>alert(1)</script>',
        direccion: 'Calle <img src=x onerror=alert(1)>',
      },
    };

    const html = generarHtmlDocumento(envioConHtml, 'guia');

    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).not.toContain('<img src=x onerror=alert(1)>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
  });
});
