-- ============================================================================
-- Ejemplos de parametrización en vivo (escenario de sustentación)
-- ============================================================================
-- Estos cambios se aplican directamente sobre SQLite, sin recompilar.
-- Al reiniciar la API, el Data Seeding solo inserta lo que no exista y NO
-- restaura estos valores. Los envíos ya registrados conservan su snapshot.
--
-- Puede ejecutar solo las sentencias que desee demostrar.
-- ============================================================================

BEGIN TRANSACTION;

-- Ejemplo A: subir la tarifa base de $45.000 a $50.000
UPDATE ParametrosNegocio
SET Valor = '50000'
WHERE Codigo = 'TARIFA_BASE';

-- Ejemplo B: cambiar el porcentaje del rango 2 (de 1.5% a 2.0%)
UPDATE RangosValorDeclarado
SET Porcentaje = '2.0'
WHERE Codigo = 'RANGO_2';

-- Ejemplo C: cambiar el IVA de 19% a 20%
UPDATE ParametrosNegocio
SET Valor = '20'
WHERE Codigo = 'TASA_IVA_PORCENTAJE';

-- Ejemplo D: adelantar el consecutivo de remesa (por ejemplo, para una nueva resolución)
-- UPDATE Consecutivos SET UltimoValor = 2000000 WHERE Nombre = 'REMESA';

COMMIT;

-- Para volver a los valores iniciales de la prueba:
-- UPDATE ParametrosNegocio SET Valor = '45000' WHERE Codigo = 'TARIFA_BASE';
-- UPDATE RangosValorDeclarado SET Porcentaje = '1.5' WHERE Codigo = 'RANGO_2';
-- UPDATE ParametrosNegocio SET Valor = '19' WHERE Codigo = 'TASA_IVA_PORCENTAJE';
-- UPDATE Consecutivos SET UltimoValor = 1000000 WHERE Nombre = 'REMESA';
