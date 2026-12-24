-- ============================================================================
-- Logistica Full Stack - Consultas de envios registrados (SQLite)
-- ============================================================================
-- Script de SOLO LECTURA para revisar los INSERT de la tabla Envios.
--
-- Como usarlo:
--   * Local: abrir BACK/API/Logistica.Api/logistica.db con DB Browser for
--     SQLite, la extension SQLite de VS Code o la de Visual Studio, y ejecutar
--     la consulta que necesites.
--   * Azure: la base vive en /home/data/logistica.db dentro del App Service
--     (no es accesible desde fuera).
--
-- Notas:
--   * RemitenteTipoDocumento / DestinatarioTipoDocumento se guardan como
--     entero: 1 = CC, 2 = CE, 3 = NIT, 4 = Pasaporte.
--   * FechaCreacionUtc esta en UTC; 'localtime' la muestra en hora local.
--   * Los importes se guardan como texto decimal; SUM() los convierte a numero.
-- ============================================================================

-- 1) RESUMEN: una fila por envio registrado (el mas reciente primero)
SELECT
  e.NumeroRemesa                                                  AS Remesa,
  datetime(e.FechaCreacionUtc, 'localtime')                       AS FechaLocal,
  e.UsuarioCreacion                                               AS Usuario,
  rc.Nombre || ' (' || rc.Departamento || ')'                     AS Origen,
  rd.Nombre || ' (' || rd.Departamento || ')'                     AS Destino,
  (CASE e.RemitenteTipoDocumento
     WHEN 1 THEN 'CC' WHEN 2 THEN 'CE' WHEN 3 THEN 'NIT'
     WHEN 4 THEN 'Pasaporte' ELSE CAST(e.RemitenteTipoDocumento AS TEXT) END)
    || ' ' || e.RemitenteNumeroDocumento                          AS DocRemitente,
  trim(
    e.RemitentePrimerNombre || ' '
    || COALESCE(e.RemitenteSegundoNombre || ' ', '')
    || e.RemitentePrimerApellido || ' '
    || COALESCE(e.RemitenteSegundoApellido, '')
  )                                                               AS Remitente,
  (CASE e.DestinatarioTipoDocumento
     WHEN 1 THEN 'CC' WHEN 2 THEN 'CE' WHEN 3 THEN 'NIT'
     WHEN 4 THEN 'Pasaporte' ELSE CAST(e.DestinatarioTipoDocumento AS TEXT) END)
    || ' ' || e.DestinatarioNumeroDocumento                       AS DocDestinatario,
  trim(
    e.DestinatarioPrimerNombre || ' '
    || COALESCE(e.DestinatarioSegundoNombre || ' ', '')
    || e.DestinatarioPrimerApellido || ' '
    || COALESCE(e.DestinatarioSegundoApellido, '')
  )                                                               AS Destinatario,
  e.PesoKg                                                        AS PesoKg,
  e.VolumenM3                                                     AS VolumenM3,
  printf('%.2f', CAST(e.ValorDeclarado AS REAL))                  AS ValorDeclarado,
  printf('%.2f', CAST(e.Subtotal AS REAL))                        AS Subtotal,
  printf('%.2f', CAST(e.Iva AS REAL))                             AS Iva,
  printf('%.2f', CAST(e.TotalPagar AS REAL))                      AS Total
FROM Envios e
LEFT JOIN Ciudades rc ON rc.Id = e.RemitenteCiudadId
LEFT JOIN Ciudades rd ON rd.Id = e.DestinatarioCiudadId
ORDER BY e.Id DESC;

-- 2) DETALLE COMPLETO de una remesa en concreto.
--    Cambia 1000002 por el numero de remesa que quieras revisar.
SELECT
  e.Id,
  e.NumeroRemesa,
  datetime(e.FechaCreacionUtc, 'localtime')                       AS FechaLocal,
  e.UsuarioCreacion,
  e.RemitenteTipoDocumento, e.RemitenteNumeroDocumento,
  e.RemitentePrimerNombre, e.RemitenteSegundoNombre,
  e.RemitentePrimerApellido, e.RemitenteSegundoApellido,
  e.RemitenteCiudadId, rc.Nombre AS RemitenteCiudad, rc.Departamento AS RemitenteDepartamento,
  e.RemitenteDireccion, e.RemitenteTelefono,
  e.DestinatarioTipoDocumento, e.DestinatarioNumeroDocumento,
  e.DestinatarioPrimerNombre, e.DestinatarioSegundoNombre,
  e.DestinatarioPrimerApellido, e.DestinatarioSegundoApellido,
  e.DestinatarioCiudadId, rd.Nombre AS DestinatarioCiudad, rd.Departamento AS DestinatarioDepartamento,
  e.DestinatarioDireccion, e.DestinatarioTelefono,
  e.Largo, e.Ancho, e.Alto, e.VolumenM3, e.PesoKg, e.ValorDeclarado,
  e.ValorBruto, e.PorcentajeRecargo, e.CargoValorDeclarado,
  e.Subtotal, e.TasaIvaPorcentaje, e.Iva, e.TotalPagar
FROM Envios e
LEFT JOIN Ciudades rc ON rc.Id = e.RemitenteCiudadId
LEFT JOIN Ciudades rd ON rd.Id = e.DestinatarioCiudadId
WHERE e.NumeroRemesa = 1000002;

-- 3) FILA CRUDA tal como quedo insertada (todas las columnas de Envios)
SELECT *
FROM Envios
ORDER BY Id DESC;

-- 4) TOTALES agregados de todos los envios registrados
SELECT
  COUNT(*)                                                       AS EnviosRegistrados,
  datetime(MIN(FechaCreacionUtc), 'localtime')                   AS PrimerEnvio,
  datetime(MAX(FechaCreacionUtc), 'localtime')                   AS UltimoEnvio,
  printf('%.2f', SUM(CAST(PesoKg AS REAL)))                      AS PesoTotalKg,
  printf('%.2f', SUM(CAST(ValorDeclarado AS REAL)))              AS ValorDeclaradoTotal,
  printf('%.2f', SUM(CAST(Subtotal AS REAL)))                    AS SubtotalTotal,
  printf('%.2f', SUM(CAST(Iva AS REAL)))                         AS IvaTotal,
  printf('%.2f', SUM(CAST(TotalPagar AS REAL)))                  AS TotalFacturado,
  printf('%.2f', AVG(CAST(TotalPagar AS REAL)))                  AS TicketPromedio
FROM Envios;
