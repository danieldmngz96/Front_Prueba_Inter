-- ============================================================================
-- Logística Full Stack - Semilla inicial idempotente (SQLite)
-- ============================================================================
-- Ejecutar DESPUÉS de 01_Esquema_Logistica_SQLite.sql.
-- La aplicación aplica migraciones y esta misma semilla automáticamente al
-- arrancar; este script se entrega como respaldo para despliegue manual.
--
-- Regla clave: INSERT OR IGNORE por clave única. Si un registro ya existe,
-- NO se sobrescribe aunque su valor haya sido modificado manualmente.
--
-- Usuario de prueba: operador / Operador2026*
-- Hash: PBKDF2-SHA256 con 210.000 iteraciones y sal aleatoria (formato propio).
-- ============================================================================

PRAGMA foreign_keys = ON;

BEGIN TRANSACTION;

-- 1. Parámetros de negocio
INSERT OR IGNORE INTO ParametrosNegocio (Codigo, Valor, Descripcion, Unidad) VALUES
    ('TARIFA_BASE', '45000', 'Tarifa base para envíos hasta el peso base', 'COP'),
    ('PESO_BASE_KG', '5', 'Peso base incluido en la tarifa base', 'kg'),
    ('VALOR_KG_ADICIONAL', '2000', 'Valor por kilogramo adicional sobre el peso base', 'COP/kg'),
    ('TOPE_VALOR_DECLARADO', '1500000', 'Tope máximo permitido para el valor declarado', 'COP'),
    ('LIMITE_VOLUMETRICO_M3', '1.2', 'Volumen máximo permitido del paquete', 'm3'),
    ('TASA_IVA_PORCENTAJE', '19', 'Porcentaje de IVA aplicado sobre el subtotal liquidado', '%');

-- 2. Rangos de valor declarado (límite inferior excluyente, superior incluyente)
INSERT OR IGNORE INTO RangosValorDeclarado (Codigo, LimiteInferior, LimiteSuperior, Porcentaje, Orden) VALUES
    ('RANGO_1', '0', '100000', '1.0', 1),
    ('RANGO_2', '100000', '500000', '1.5', 2),
    ('RANGO_3', '500000', '750000', '2.5', 3),
    ('RANGO_4', '750000', '1000000', '3.0', 4),
    ('RANGO_5', '1000000', '1500000', '4.0', 5);

-- 3. Ciudades capitales de Colombia (32 ciudades, código DANE único)
INSERT OR IGNORE INTO Ciudades (CodigoDane, Nombre, Departamento) VALUES
    ('91001', 'Leticia', 'Amazonas'),
    ('05001', 'Medellín', 'Antioquia'),
    ('81001', 'Arauca', 'Arauca'),
    ('08001', 'Barranquilla', 'Atlántico'),
    ('13001', 'Cartagena de Indias', 'Bolívar'),
    ('15001', 'Tunja', 'Boyacá'),
    ('17001', 'Manizales', 'Caldas'),
    ('18001', 'Florencia', 'Caquetá'),
    ('85001', 'Yopal', 'Casanare'),
    ('19001', 'Popayán', 'Cauca'),
    ('20001', 'Valledupar', 'Cesar'),
    ('27001', 'Quibdó', 'Chocó'),
    ('23001', 'Montería', 'Córdoba'),
    ('11001', 'Bogotá D.C.', 'Cundinamarca'),
    ('94001', 'Inírida', 'Guainía'),
    ('95001', 'San José del Guaviare', 'Guaviare'),
    ('41001', 'Neiva', 'Huila'),
    ('44001', 'Riohacha', 'La Guajira'),
    ('47001', 'Santa Marta', 'Magdalena'),
    ('50001', 'Villavicencio', 'Meta'),
    ('52001', 'Pasto', 'Nariño'),
    ('54001', 'Cúcuta', 'Norte de Santander'),
    ('86001', 'Mocoa', 'Putumayo'),
    ('63001', 'Armenia', 'Quindío'),
    ('66001', 'Pereira', 'Risaralda'),
    ('88001', 'San Andrés', 'San Andrés y Providencia'),
    ('68001', 'Bucaramanga', 'Santander'),
    ('70001', 'Sincelejo', 'Sucre'),
    ('73001', 'Ibagué', 'Tolima'),
    ('76001', 'Cali', 'Valle del Cauca'),
    ('97001', 'Mitú', 'Vaupés'),
    ('99001', 'Puerto Carreño', 'Vichada');

-- 4. Usuario de prueba (contraseña: Operador2026*)
INSERT OR IGNORE INTO Usuarios (Id, NombreUsuario, NombreCompleto, Rol, HashContrasena, Activo, FechaCreacionUtc) VALUES
    (1, 'operador', 'Operador Logístico', 'Operador',
     'PBKDF2-SHA256$210000$qnOrGD28za1Vl5kbjui+gg==$ypuP0Amyo/cpg4MK/ns/Tf6kQKuL+DM4vKVcYA9CfGc=',
     1, strftime('%Y-%m-%d %H:%M:%f', 'now'));

-- 5. Consecutivo de remesa (la primera venta se incrementa a 1000001)
INSERT OR IGNORE INTO Consecutivos (Nombre, UltimoValor) VALUES ('REMESA', 1000000);

COMMIT;
