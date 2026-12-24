#!/usr/bin/env node
// ============================================================================
// Logistica Full Stack - Visor de envios registrados (solo lectura)
// ============================================================================
// Usa la base SQLite local de la API (BACK/API/Logistica.Api/logistica.db).
// No requiere instalar nada: usa el modulo node:sqlite de Node 22+.
//
// Uso:
//   node ver_envios.js                     -> resumen de todos los envios
//   node ver_envios.js --detalle 1000002   -> detalle completo de una remesa
//   node ver_envios.js --db "ruta/logistica.db"
//   node ver_envios.js --json              -> imprime el resultado como JSON
// ============================================================================
const path = require('node:path');
const fs = require('node:fs');
const { DatabaseSync } = require('node:sqlite');

const TIPOS_DOCUMENTO = { 1: 'CC', 2: 'CE', 3: 'NIT', 4: 'Pasaporte' };

function leerArgumentos(argv) {
  const opciones = {
    db: path.resolve(__dirname, '..', 'API', 'Logistica.Api', 'logistica.db'),
    detalle: null,
    json: false,
    ayuda: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--detalle' || arg === '-d') {
      opciones.detalle = Number(argv[++i]);
    } else if (arg === '--db') {
      opciones.db = path.resolve(argv[++i] ?? '');
    } else if (arg === '--json') {
      opciones.json = true;
    } else if (arg === '--ayuda' || arg === '-h' || arg === '--help') {
      opciones.ayuda = true;
    } else if (!Number.isNaN(Number(arg))) {
      opciones.detalle = Number(arg);
    }
  }

  return opciones;
}

function mostrarAyuda() {
  console.log(`Uso:
  node ver_envios.js                     Resumen de todos los envios registrados
  node ver_envios.js --detalle 1000002   Detalle completo de una remesa
  node ver_envios.js 1000002             Igual que --detalle 1000002
  node ver_envios.js --db "ruta.db"      Usa otra base SQLite
  node ver_envios.js --json              Salida JSON (resumen o detalle)`);
}

function fechaLocal(utc) {
  if (!utc) return '-';
  const texto = String(utc).replace(' ', 'T');
  const fecha = new Date(texto.endsWith('Z') ? texto : texto + 'Z');
  return Number.isNaN(fecha.getTime()) ? String(utc) : fecha.toLocaleString('es-CO');
}

function nombreCompleto(primerNombre, segundoNombre, primerApellido, segundoApellido) {
  return [primerNombre, segundoNombre, primerApellido, segundoApellido].filter(Boolean).join(' ');
}

function numero(valor, decimales = 2) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return String(valor ?? '-');
  return n.toLocaleString('es-CO', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
}

function peso(valor) {
  const n = Number(valor);
  if (!Number.isFinite(n)) return String(valor ?? '-');
  return n.toLocaleString('es-CO', { maximumFractionDigits: 3 });
}

function construirTabla(filas, columnas) {
  const anchos = columnas.map((c) => Math.max(c.titulo.length, ...filas.map((f) => String(f[c.clave] ?? '').length)));
  const formatear = (valores) => valores.map((v, i) => String(v ?? '').padEnd(anchos[i])).join(' | ');

  const salida = [
    formatear(columnas.map((c) => c.titulo)),
    anchos.map((a) => '-'.repeat(a)).join('-+-'),
    ...filas.map((f) => formatear(columnas.map((c) => f[c.clave]))),
  ];
  return salida.join('\n');
}

function main() {
  const opciones = leerArgumentos(process.argv.slice(2));
  if (opciones.ayuda) {
    mostrarAyuda();
    return;
  }

  if (!fs.existsSync(opciones.db)) {
    console.error(`No existe la base SQLite en: ${opciones.db}`);
    console.error('Indica otra ruta con --db o arranca la API local al menos una vez.');
    process.exitCode = 1;
    return;
  }

  const db = new DatabaseSync(opciones.db, { readOnly: true });

  try {
    const filas = db
      .prepare(
        `SELECT
           e.Id,
           e.NumeroRemesa,
           e.FechaCreacionUtc,
           e.UsuarioCreacion,
           e.RemitenteTipoDocumento,
           e.RemitenteNumeroDocumento,
           e.RemitentePrimerNombre,
           e.RemitenteSegundoNombre,
           e.RemitentePrimerApellido,
           e.RemitenteSegundoApellido,
           e.RemitenteCiudadId,
           rc.Nombre AS RemitenteCiudad,
           rc.Departamento AS RemitenteDepartamento,
           e.RemitenteDireccion,
           e.RemitenteTelefono,
           e.DestinatarioTipoDocumento,
           e.DestinatarioNumeroDocumento,
           e.DestinatarioPrimerNombre,
           e.DestinatarioSegundoNombre,
           e.DestinatarioPrimerApellido,
           e.DestinatarioSegundoApellido,
           e.DestinatarioCiudadId,
           rd.Nombre AS DestinatarioCiudad,
           rd.Departamento AS DestinatarioDepartamento,
           e.DestinatarioDireccion,
           e.DestinatarioTelefono,
           e.Largo,
           e.Ancho,
           e.Alto,
           e.VolumenM3,
           e.PesoKg,
           e.ValorDeclarado,
           e.ValorBruto,
           e.PorcentajeRecargo,
           e.CargoValorDeclarado,
           e.Subtotal,
           e.TasaIvaPorcentaje,
           e.Iva,
           e.TotalPagar
         FROM Envios e
         LEFT JOIN Ciudades rc ON rc.Id = e.RemitenteCiudadId
         LEFT JOIN Ciudades rd ON rd.Id = e.DestinatarioCiudadId
         ORDER BY e.Id DESC`,
      )
      .all();

    const enriquecidas = filas.map((f) => ({
      ...f,
      FechaLocal: fechaLocal(f.FechaCreacionUtc),
      Remitente: nombreCompleto(
        f.RemitentePrimerNombre,
        f.RemitenteSegundoNombre,
        f.RemitentePrimerApellido,
        f.RemitenteSegundoApellido,
      ),
      Destinatario: nombreCompleto(
        f.DestinatarioPrimerNombre,
        f.DestinatarioSegundoNombre,
        f.DestinatarioPrimerApellido,
        f.DestinatarioSegundoApellido,
      ),
      DocRemitente: `${TIPOS_DOCUMENTO[f.RemitenteTipoDocumento] ?? f.RemitenteTipoDocumento} ${f.RemitenteNumeroDocumento}`,
      DocDestinatario: `${TIPOS_DOCUMENTO[f.DestinatarioTipoDocumento] ?? f.DestinatarioTipoDocumento} ${f.DestinatarioNumeroDocumento}`,
    }));

    if (opciones.detalle !== null) {
      const fila = enriquecidas.find((f) => Number(f.NumeroRemesa) === opciones.detalle);
      if (!fila) {
        console.error(`No se encontro la remesa ${opciones.detalle} en ${opciones.db}`);
        process.exitCode = 1;
        return;
      }

      if (opciones.json) {
        console.log(JSON.stringify(fila, null, 2));
        return;
      }

      const seccion = (titulo) => `\n== ${titulo} ==`;
      console.log(`Remesa #${fila.NumeroRemesa}  (Id interno ${fila.Id})`);
      console.log(`Registrada: ${fila.FechaLocal}  |  Usuario: ${fila.UsuarioCreacion}`);
      console.log(seccion('Remitente'));
      console.log(`  Nombre:     ${fila.Remitente}`);
      console.log(`  Documento:  ${fila.DocRemitente}`);
      console.log(`  Direccion:  ${fila.RemitenteDireccion}`);
      console.log(`  Ciudad:     ${fila.RemitenteCiudad} (${fila.RemitenteDepartamento})`);
      console.log(`  Telefono:   ${fila.RemitenteTelefono}`);
      console.log(seccion('Destinatario'));
      console.log(`  Nombre:     ${fila.Destinatario}`);
      console.log(`  Documento:  ${fila.DocDestinatario}`);
      console.log(`  Direccion:  ${fila.DestinatarioDireccion}`);
      console.log(`  Ciudad:     ${fila.DestinatarioCiudad} (${fila.DestinatarioDepartamento})`);
      console.log(`  Telefono:   ${fila.DestinatarioTelefono}`);
      console.log(seccion('Paquete'));
      console.log(`  Dimensiones: ${peso(fila.Largo)} x ${peso(fila.Ancho)} x ${peso(fila.Alto)} m`);
      console.log(`  Volumen:     ${peso(fila.VolumenM3)} m3`);
      console.log(`  Peso:        ${peso(fila.PesoKg)} kg`);
      console.log(`  Declarado:   $ ${numero(fila.ValorDeclarado)}`);
      console.log(seccion('Liquidacion'));
      console.log(`  Valor bruto:           $ ${numero(fila.ValorBruto)}`);
      console.log(`  Recargo declarado:     ${numero(fila.PorcentajeRecargo)} %  ->  $ ${numero(fila.CargoValorDeclarado)}`);
      console.log(`  Subtotal:              $ ${numero(fila.Subtotal)}`);
      console.log(`  IVA (${numero(fila.TasaIvaPorcentaje)} %):        $ ${numero(fila.Iva)}`);
      console.log(`  TOTAL A PAGAR:         $ ${numero(fila.TotalPagar)}`);
      return;
    }

    if (opciones.json) {
      console.log(JSON.stringify(enriquecidas, null, 2));
      return;
    }

    if (enriquecidas.length === 0) {
      console.log(`La base ${opciones.db} no tiene envios registrados todavia.`);
      return;
    }

    const resumen = enriquecidas.map((f) => ({
      Remesa: `#${f.NumeroRemesa}`,
      Fecha: f.FechaLocal,
      Usuario: f.UsuarioCreacion,
      Ruta: `${f.RemitenteCiudad} -> ${f.DestinatarioCiudad}`,
      Remitente: f.Remitente,
      Destinatario: f.Destinatario,
      'Peso(kg)': peso(f.PesoKg),
      'Total(COP)': numero(f.TotalPagar),
    }));

    console.log(`Base: ${opciones.db}`);
    console.log(construirTabla(resumen, [
      { clave: 'Remesa', titulo: 'Remesa' },
      { clave: 'Fecha', titulo: 'Fecha' },
      { clave: 'Usuario', titulo: 'Usuario' },
      { clave: 'Ruta', titulo: 'Ruta' },
      { clave: 'Remitente', titulo: 'Remitente' },
      { clave: 'Destinatario', titulo: 'Destinatario' },
      { clave: 'Peso(kg)', titulo: 'Peso(kg)' },
      { clave: 'Total(COP)', titulo: 'Total(COP)' },
    ]));

    const totales = enriquecidas.reduce(
      (acc, f) => ({
        total: acc.total + Number(f.TotalPagar || 0),
        peso: acc.peso + Number(f.PesoKg || 0),
      }),
      { total: 0, peso: 0 },
    );
    console.log('');
    console.log(`Envios: ${enriquecidas.length}  |  Peso total: ${peso(totales.peso)} kg  |  Facturado: $ ${numero(totales.total)}`);
    console.log('Para ver un envio completo: node ver_envios.js --detalle <numeroRemesa>');
  } finally {
    db.close();
  }
}

main();
