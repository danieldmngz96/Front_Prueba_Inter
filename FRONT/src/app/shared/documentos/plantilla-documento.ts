import {
  Envio,
  ETIQUETAS_DOCUMENTO,
  PersonaDetalle,
  TipoDocumentoImpresion,
} from '../../domain/modelos/envio.model';
import {
  formatearCop,
  formatearFechaHora,
  formatearNumero,
  formatearPorcentaje,
  nombreCompleto,
} from '../formato';

export const TITULOS_DOCUMENTO: Record<TipoDocumentoImpresion, string> = {
  guia: 'Guía de remesa',
  factura: 'Factura de venta',
};

export function escaparHtml(valor: unknown): string {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function datosPersona(persona: PersonaDetalle): string {
  return `${persona.ciudad}, ${persona.departamento}`;
}

function bloquePersona(titulo: string, persona: PersonaDetalle, clase: string): string {
  const documento = `${ETIQUETAS_DOCUMENTO[persona.tipoDocumento]} ${persona.numeroDocumento}`;

  return `
    <div class="persona ${clase}">
      <div class="persona__cabecera">
        <span class="persona__rol">${escaparHtml(titulo)}</span>
        <span class="persona__ciudad">${escaparHtml(datosPersona(persona))}</span>
      </div>
      <h3>${escaparHtml(nombreCompleto(persona))}</h3>
      <p class="persona__documento">${escaparHtml(documento)}</p>
      <dl class="persona__datos">
        <div><dt>Dirección</dt><dd>${escaparHtml(persona.direccion)}</dd></div>
        <div><dt>Teléfono</dt><dd>${escaparHtml(persona.telefono)}</dd></div>
        <div><dt>Ciudad</dt><dd>${escaparHtml(persona.ciudad)} · ${escaparHtml(persona.departamento)}</dd></div>
      </dl>
    </div>
  `;
}

function cabecera(envio: Envio, tipo: TipoDocumentoImpresion): string {
  const titulo = TITULOS_DOCUMENTO[tipo];
  const prefijo = tipo === 'factura' ? 'FV' : 'GR';

  return `
    <header class="cabecera">
      <div class="marca">
        <span class="marca__simbolo" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="38" height="38">
            <rect width="64" height="64" rx="16" fill="#0b1424"/>
            <path d="M10 34h12l5-15 8 28 6-19 4 6h9" fill="none" stroke="#d8ff4f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
        <span class="marca__texto">
          <strong>PULSO</strong>
          <small>LOGÍSTICO</small>
        </span>
      </div>
      <div class="documento-id">
        <span class="documento-id__tipo">${escaparHtml(titulo)}</span>
        <span class="documento-id__numero">${prefijo}-${escaparHtml(envio.numeroRemesa)}</span>
        <span class="documento-id__fecha">Emitido el ${escaparHtml(formatearFechaHora(envio.fechaCreacionUtc))}</span>
      </div>
    </header>
    <div class="cinta"></div>
  `;
}

function pie(envio: Envio): string {
  return `
    <footer class="pie">
      <div class="pie__barcode">
        <div class="codigo-barras" aria-hidden="true"></div>
        <strong>REMESA ${escaparHtml(envio.numeroRemesa)}</strong>
      </div>
      <div class="pie__legal">
        <p>Documento generado electrónicamente por Pulso Logístico el ${escaparHtml(formatearFechaHora(new Date().toISOString()))}.</p>
        <p>Registrado por ${escaparHtml(envio.usuarioCreacion)} · Este documento sirve como soporte del servicio prestado.</p>
      </div>
    </footer>
  `;
}

function cuerpoGuia(envio: Envio): string {
  const { remitente, destinatario, paquete, liquidacion } = envio;

  return `
    <section class="ruta">
      <div class="ruta__punto">
        <span class="ruta__etiqueta">Origen</span>
        <strong>${escaparHtml(remitente.ciudad)}</strong>
        <small>${escaparHtml(remitente.departamento)}</small>
      </div>
      <div class="ruta__linea" aria-hidden="true">
        <span></span>
        <span class="ruta__camion">&#9654;</span>
        <span></span>
      </div>
      <div class="ruta__punto ruta__punto--derecha">
        <span class="ruta__etiqueta">Destino</span>
        <strong>${escaparHtml(destinatario.ciudad)}</strong>
        <small>${escaparHtml(destinatario.departamento)}</small>
      </div>
    </section>

    <section class="personas">
      ${bloquePersona('Remitente', remitente, 'persona--remitente')}
      ${bloquePersona('Destinatario', destinatario, 'persona--destinatario')}
    </section>

    <section class="seccion">
      <div class="seccion__titulo"><span>01</span> Detalle del paquete</div>
      <div class="metricas">
        <div class="metrica">
          <span>Peso</span>
          <strong>${escaparHtml(formatearNumero(paquete.pesoKg, 2))} kg</strong>
        </div>
        <div class="metrica">
          <span>Volumen</span>
          <strong>${escaparHtml(formatearNumero(paquete.volumenM3, 6))} m³</strong>
        </div>
        <div class="metrica">
          <span>Dimensiones</span>
          <strong>${escaparHtml(formatearNumero(paquete.largo, 2))} × ${escaparHtml(formatearNumero(paquete.ancho, 2))} × ${escaparHtml(formatearNumero(paquete.alto, 2))} m</strong>
        </div>
        <div class="metrica">
          <span>Valor declarado</span>
          <strong>${escaparHtml(formatearCop(paquete.valorDeclarado))}</strong>
        </div>
      </div>
    </section>

    <section class="seccion">
      <div class="seccion__titulo"><span>02</span> Liquidación del envío</div>
      <table class="tabla">
        <thead>
          <tr>
            <th>Concepto</th>
            <th class="derecha">Valor</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Servicio de transporte <small>Tarifa base + kilogramos adicionales</small></td>
            <td class="derecha mono">${escaparHtml(formatearCop(liquidacion.valorBruto))}</td>
          </tr>
          <tr>
            <td>Cargo por valor declarado <small>${escaparHtml(formatearPorcentaje(liquidacion.porcentajeRecargo))} sobre el valor bruto</small></td>
            <td class="derecha mono">${escaparHtml(formatearCop(liquidacion.cargoValorDeclarado))}</td>
          </tr>
          <tr>
            <td>Subtotal</td>
            <td class="derecha mono">${escaparHtml(formatearCop(liquidacion.subtotal))}</td>
          </tr>
          <tr>
            <td>IVA <small>${escaparHtml(formatearPorcentaje(liquidacion.tasaIvaPorcentaje))}</small></td>
            <td class="derecha mono">${escaparHtml(formatearCop(liquidacion.iva))}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td>Total a pagar</td>
            <td class="derecha mono">${escaparHtml(formatearCop(liquidacion.totalPagar))}</td>
          </tr>
        </tfoot>
      </table>
    </section>

    <section class="notas">
      <p><strong>Observaciones:</strong> el valor declarado constituye el límite de responsabilidad del operador logístico. Verifica los datos al momento de la entrega y conserva esta guía como soporte del envío.</p>
    </section>

    <div class="firmas">
      <div><span></span><small>Firma de quien recibe</small></div>
      <div><span></span><small>Documento / parentesco</small></div>
    </div>
  `;
}

function cuerpoFactura(envio: Envio): string {
  const { remitente, destinatario, paquete, liquidacion } = envio;
  const documento = `${ETIQUETAS_DOCUMENTO[remitente.tipoDocumento]} ${remitente.numeroDocumento}`;

  return `
    <section class="factura-cabecera">
      <div class="cliente">
        <span class="seccion__sobretitulo">Facturar a</span>
        <h2>${escaparHtml(nombreCompleto(remitente))}</h2>
        <p>${escaparHtml(documento)}</p>
        <dl class="persona__datos">
          <div><dt>Dirección</dt><dd>${escaparHtml(remitente.direccion)}</dd></div>
          <div><dt>Ciudad</dt><dd>${escaparHtml(remitente.ciudad)} · ${escaparHtml(remitente.departamento)}</dd></div>
          <div><dt>Teléfono</dt><dd>${escaparHtml(remitente.telefono)}</dd></div>
        </dl>
      </div>
      <div class="resumen-envio">
        <div><span>Remesa</span><strong class="mono">#${escaparHtml(envio.numeroRemesa)}</strong></div>
        <div><span>Fecha</span><strong>${escaparHtml(formatearFechaHora(envio.fechaCreacionUtc))}</strong></div>
        <div><span>Ruta</span><strong>${escaparHtml(remitente.ciudad)} → ${escaparHtml(destinatario.ciudad)}</strong></div>
        <div><span>Destinatario</span><strong>${escaparHtml(nombreCompleto(destinatario))}</strong></div>
      </div>
    </section>

    <section class="seccion">
      <div class="seccion__titulo"><span>01</span> Conceptos facturados</div>
      <table class="tabla tabla--factura">
        <thead>
          <tr>
            <th class="col-num">#</th>
            <th>Descripción</th>
            <th>Detalle</th>
            <th class="derecha">Valor</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="col-num">1</td>
            <td><strong>Servicio de mensajería</strong></td>
            <td>Transporte de paquete · ${escaparHtml(formatearNumero(paquete.pesoKg, 2))} kg · ${escaparHtml(formatearNumero(paquete.volumenM3, 4))} m³</td>
            <td class="derecha mono">${escaparHtml(formatearCop(liquidacion.valorBruto))}</td>
          </tr>
          <tr>
            <td class="col-num">2</td>
            <td><strong>Cargo por valor declarado</strong></td>
            <td>${escaparHtml(formatearPorcentaje(liquidacion.porcentajeRecargo))} sobre el valor bruto · Valor declarado: ${escaparHtml(formatearCop(paquete.valorDeclarado))}</td>
            <td class="derecha mono">${escaparHtml(formatearCop(liquidacion.cargoValorDeclarado))}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="totales">
      <div class="totales__nota">
        <strong>Información del envío</strong>
        <p>Destino: ${escaparHtml(destinatario.ciudad)} (${escaparHtml(destinatario.departamento)}), ${escaparHtml(destinatario.direccion)}.</p>
        <p>Las tarifas aplicadas corresponden a los parámetros vigentes al momento del registro de la remesa.</p>
      </div>
      <table class="tabla-totales">
        <tbody>
          <tr><td>Subtotal</td><td class="mono">${escaparHtml(formatearCop(liquidacion.subtotal))}</td></tr>
          <tr><td>IVA (${escaparHtml(formatearPorcentaje(liquidacion.tasaIvaPorcentaje))})</td><td class="mono">${escaparHtml(formatearCop(liquidacion.iva))}</td></tr>
        </tbody>
        <tfoot>
          <tr><td>Total a pagar</td><td class="mono">${escaparHtml(formatearCop(liquidacion.totalPagar))}</td></tr>
        </tfoot>
      </table>
    </section>

    <section class="notas">
      <p>Esta factura se genera automáticamente a partir del registro de la remesa <strong>#${escaparHtml(envio.numeroRemesa)}</strong> y constituye el soporte del servicio de transporte facturado al remitente.</p>
    </section>
  `;
}

function estilosDocumento(): string {
  return `
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body {
      background: #e8ecf0;
      color: #111a2b;
      font-family: 'Manrope Variable', 'Segoe UI', Arial, sans-serif;
      font-size: 11.5px;
      line-height: 1.45;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .vista { min-height: 100vh; padding: 22px 14px 34px; display: flex; justify-content: center; align-items: flex-start; }
    .hoja {
      width: 210mm;
      min-height: 297mm;
      padding: 14mm 15mm 11mm;
      background: #fff;
      box-shadow: 0 24px 60px rgba(15, 23, 42, .2);
      display: flex;
      flex-direction: column;
    }
    .cabecera { display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; }
    .marca { display: flex; align-items: center; gap: 10px; }
    .marca__simbolo { display: inline-flex; }
    .marca__texto { display: flex; flex-direction: column; line-height: 1; }
    .marca__texto strong { font-family: 'Sora Variable', 'Segoe UI', Arial, sans-serif; font-size: 23px; letter-spacing: -0.04em; font-weight: 800; }
    .marca__texto small { margin-top: 4px; font-size: 8.5px; letter-spacing: .24em; font-weight: 800; color: #6b7a90; }
    .documento-id { display: flex; flex-direction: column; align-items: flex-end; text-align: right; }
    .documento-id__tipo { font-size: 9px; font-weight: 800; letter-spacing: .18em; text-transform: uppercase; color: #5e6d82; }
    .documento-id__numero { margin-top: 2px; font-family: 'Sora Variable', 'Segoe UI', Arial, sans-serif; font-size: 22px; font-weight: 800; letter-spacing: -0.03em; color: #0b1424; }
    .documento-id__fecha { margin-top: 3px; font-size: 9.5px; color: #6b7a90; }
    .cinta { height: 3px; margin: 15px 0 18px; border-radius: 99px; background: linear-gradient(90deg, #c6ef3e 0%, #c6ef3e 22%, #59d9ef 22%, #59d9ef 30%, #e6ebf0 30%, #e6ebf0 100%); }

    .ruta { display: grid; grid-template-columns: 1fr 1.1fr 1fr; align-items: center; padding: 13px 17px; border: 1px solid #dfe5ec; border-radius: 12px; background: #f8fafb; }
    .ruta__punto { display: flex; flex-direction: column; }
    .ruta__punto--derecha { align-items: flex-end; text-align: right; }
    .ruta__etiqueta { font-size: 8px; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; color: #728196; }
    .ruta__punto strong { margin-top: 2px; font-family: 'Sora Variable', 'Segoe UI', Arial, sans-serif; font-size: 19px; letter-spacing: -0.03em; }
    .ruta__punto small { color: #66758a; font-size: 10px; }
    .ruta__linea { display: flex; align-items: center; gap: 7px; padding: 0 16px; }
    .ruta__linea > span:not(.ruta__camion) { flex: 1; height: 1px; background: repeating-linear-gradient(90deg, #b5c1cf 0 5px, transparent 5px 9px); }
    .ruta__camion { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 50%; background: #0b1424; color: #d8ff4f; font-size: 9px; }

    .personas { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 13px; }
    .persona { padding: 12px 13px; border: 1px solid #e0e6ed; border-radius: 10px; background: #fff; }
    .persona--destinatario { background: #f8fafb; }
    .persona__cabecera { display: flex; justify-content: space-between; gap: 10px; align-items: center; }
    .persona__rol { font-size: 8px; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; color: #0b1424; background: #eaf3c9; border-radius: 99px; padding: 2px 7px; }
    .persona__ciudad { font-size: 9px; color: #6b7a90; font-weight: 700; }
    .persona h3 { margin-top: 7px; font-family: 'Sora Variable', 'Segoe UI', Arial, sans-serif; font-size: 13.5px; line-height: 1.25; letter-spacing: -0.02em; }
    .persona__documento { margin-top: 2px; font-size: 10px; font-weight: 700; color: #5a687d; }
    .persona__datos { margin: 8px 0 0; display: grid; gap: 4px; }
    .persona__datos > div { display: grid; grid-template-columns: 62px 1fr; gap: 8px; }
    .persona__datos dt { font-size: 8.5px; text-transform: uppercase; letter-spacing: .08em; font-weight: 800; color: #7c8a9e; padding-top: 1px; }
    .persona__datos dd { margin: 0; font-size: 10.5px; color: #263247; overflow-wrap: anywhere; }

    .seccion { margin-top: 18px; }
    .seccion__titulo { display: flex; align-items: center; gap: 7px; margin-bottom: 8px; font-family: 'Sora Variable', 'Segoe UI', Arial, sans-serif; font-size: 12px; font-weight: 700; letter-spacing: -0.01em; }
    .seccion__titulo span { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 6px; background: #0b1424; color: #d8ff4f; font-size: 8px; font-weight: 800; letter-spacing: .04em; }
    .seccion__sobretitulo { font-size: 8.5px; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; color: #6b7a90; }

    .metricas { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
    .metrica { padding: 10px 11px; border: 1px solid #e0e6ed; border-radius: 9px; background: #f8fafb; min-width: 0; }
    .metrica span { display: block; font-size: 8px; font-weight: 800; text-transform: uppercase; letter-spacing: .12em; color: #758398; }
    .metrica strong { display: block; margin-top: 4px; font-size: 11px; line-height: 1.3; color: #111a2b; }

    .tabla { width: 100%; border-collapse: collapse; }
    .tabla th { padding: 8px 10px; background: #0b1424; color: #f4f7ee; text-align: left; font-size: 8.5px; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; }
    .tabla th:first-child { border-radius: 8px 0 0 0; }
    .tabla th:last-child { border-radius: 0 8px 0 0; }
    .tabla td { padding: 9px 10px; border-bottom: 1px solid #e5eaf0; vertical-align: top; font-size: 10.5px; color: #223047; }
    .tabla td small { display: block; margin-top: 2px; color: #728196; font-size: 9px; }
    .tabla tbody tr:nth-child(even) { background: #fafbfc; }
    .tabla tfoot td { padding: 11px 10px; border-top: 2px solid #0b1424; border-bottom: 0; background: #f3f8df; font-family: 'Sora Variable', 'Segoe UI', Arial, sans-serif; font-weight: 800; font-size: 13px; color: #0b1424; }
    .tabla tfoot td:first-child { border-radius: 0 0 0 8px; }
    .tabla tfoot td:last-child { border-radius: 0 0 8px 0; color: #0b1424; }
    .derecha { text-align: right !important; }
    .mono { font-variant-numeric: tabular-nums; white-space: nowrap; }
    .col-num { width: 28px; color: #728196; font-weight: 700; }

    .notas { margin-top: 14px; padding: 10px 12px; border-left: 3px solid #c6ef3e; border-radius: 0 8px 8px 0; background: #f8fafb; color: #536176; font-size: 9.5px; line-height: 1.55; }
    .notas strong { color: #1f2c40; }
    .notas p + p { margin-top: 4px; }

    .firmas { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-top: auto; padding-top: 42px; }
    .firmas > div { display: flex; flex-direction: column; gap: 5px; }
    .firmas span { height: 1px; background: #b8c3d1; }
    .firmas small { color: #7a889b; font-size: 8.5px; }

    .factura-cabecera { display: grid; grid-template-columns: 1.45fr 1fr; gap: 18px; align-items: stretch; }
    .cliente { padding: 13px 14px; border: 1px solid #e0e6ed; border-radius: 10px 0 0 10px; border-right: 0; }
    .cliente h2 { margin-top: 4px; font-family: 'Sora Variable', 'Segoe UI', Arial, sans-serif; font-size: 16px; line-height: 1.2; letter-spacing: -0.025em; }
    .cliente > p { margin-top: 2px; font-size: 10px; font-weight: 700; color: #5a687d; }
    .resumen-envio { display: grid; gap: 6px; padding: 12px 13px; border-radius: 0 10px 10px 0; background: #0b1424; color: #f4f7ee; }
    .resumen-envio > div { display: flex; flex-direction: column; gap: 1px; }
    .resumen-envio span { font-size: 8px; font-weight: 800; text-transform: uppercase; letter-spacing: .12em; color: #9caabd; }
    .resumen-envio strong { font-size: 10px; font-weight: 700; line-height: 1.35; overflow-wrap: anywhere; }
    .resumen-envio strong.mono { color: #d8ff4f; font-size: 12px; }
    .tabla--factura td:nth-child(2) { width: 23%; }
    .tabla--factura td:nth-child(3) { color: #5c6b80; font-size: 9.5px; }

    .totales { display: grid; grid-template-columns: 1fr 0.82fr; gap: 18px; align-items: start; margin-top: 14px; }
    .totales__nota { padding: 10px 12px; border: 1px solid #e0e6ed; border-radius: 9px; background: #f8fafb; color: #647287; font-size: 9.5px; line-height: 1.55; }
    .totales__nota strong { display: block; margin-bottom: 4px; color: #1f2c40; font-size: 10px; }
    .totales__nota p + p { margin-top: 4px; }
    .tabla-totales { width: 100%; border-collapse: collapse; }
    .tabla-totales td { padding: 6px 9px; font-size: 10.5px; color: #44536a; border-bottom: 1px solid #e5eaf0; }
    .tabla-totales td:last-child { text-align: right; font-weight: 700; color: #18253b; }
    .tabla-totales tfoot td { padding: 10px 9px; border-bottom: 0; background: #0b1424; color: #f4f7ee; font-family: 'Sora Variable', 'Segoe UI', Arial, sans-serif; font-size: 12.5px; font-weight: 700; }
    .tabla-totales tfoot td:last-child { color: #d8ff4f; font-size: 14px; font-weight: 800; }
    .tabla-totales tfoot td:first-child { border-radius: 8px 0 0 8px; }
    .tabla-totales tfoot td:last-child { border-radius: 0 8px 8px 0; }

    .pie { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; margin-top: 24px; padding-top: 12px; border-top: 1px solid #e2e8ef; }
    .pie__barcode { display: flex; flex-direction: column; gap: 4px; }
    .codigo-barras { width: 148px; height: 32px; background: repeating-linear-gradient(90deg, #0b1424 0 2px, transparent 2px 4px, #0b1424 4px 5px, transparent 5px 8px, #0b1424 8px 11px, transparent 11px 13px); }
    .pie__barcode strong { font-size: 8px; letter-spacing: .14em; color: #4f5d72; font-weight: 800; }
    .pie__legal { text-align: right; color: #7b899c; font-size: 8.5px; line-height: 1.5; }

    @media (max-width: 820px) {
      .vista { padding: 0; background: #fff; }
      .hoja { width: 100%; min-height: 100vh; padding: 22px 18px 28px; box-shadow: none; }
      .personas, .factura-cabecera, .totales { grid-template-columns: 1fr; }
      .cliente { border-radius: 10px 10px 0 0; border-right: 1px solid #e0e6ed; border-bottom: 0; }
      .resumen-envio { border-radius: 0 0 10px 10px; }
      .metricas { grid-template-columns: repeat(2, 1fr); }
      .ruta { grid-template-columns: 1fr; gap: 8px; }
      .ruta__punto--derecha { align-items: flex-start; text-align: left; }
      .ruta__linea { display: none; }
      .pie { flex-direction: column; align-items: flex-start; }
      .pie__legal { text-align: left; }
    }

    @media print {
      @page { size: A4; margin: 0; }
      html, body { background: #fff; }
      .vista { display: block; min-height: 0; padding: 0; }
      .hoja { width: 210mm; min-height: 297mm; box-shadow: none; margin: 0; break-inside: avoid; }
    }
  `;
}

export function generarHtmlDocumento(envio: Envio, tipo: TipoDocumentoImpresion): string {
  const cuerpo = tipo === 'guia' ? cuerpoGuia(envio) : cuerpoFactura(envio);
  const titulo = `${TITULOS_DOCUMENTO[tipo]} #${envio.numeroRemesa}`;

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escaparHtml(titulo)}</title>
  <style>${estilosDocumento()}</style>
</head>
<body>
  <div class="vista">
    <article class="hoja">
      ${cabecera(envio, tipo)}
      ${cuerpo}
      ${pie(envio)}
    </article>
  </div>
</body>
</html>`;
}
