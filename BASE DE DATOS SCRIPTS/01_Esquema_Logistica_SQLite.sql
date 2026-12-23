CREATE TABLE IF NOT EXISTS "__EFMigrationsHistory" (
    "MigrationId" TEXT NOT NULL CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY,
    "ProductVersion" TEXT NOT NULL
);

BEGIN TRANSACTION;
CREATE TABLE "Ciudades" (
    "Id" INTEGER NOT NULL CONSTRAINT "PK_Ciudades" PRIMARY KEY AUTOINCREMENT,
    "CodigoDane" TEXT NOT NULL,
    "Nombre" TEXT NOT NULL,
    "Departamento" TEXT NOT NULL
);

CREATE TABLE "Consecutivos" (
    "Nombre" TEXT NOT NULL CONSTRAINT "PK_Consecutivos" PRIMARY KEY,
    "UltimoValor" INTEGER NOT NULL
);

CREATE TABLE "Envios" (
    "Id" INTEGER NOT NULL CONSTRAINT "PK_Envios" PRIMARY KEY AUTOINCREMENT,
    "NumeroRemesa" INTEGER NOT NULL,
    "FechaCreacionUtc" TEXT NOT NULL,
    "UsuarioCreacion" TEXT NOT NULL,
    "RemitenteTipoDocumento" INTEGER NOT NULL,
    "RemitenteNumeroDocumento" TEXT NOT NULL,
    "RemitentePrimerNombre" TEXT NOT NULL,
    "RemitenteSegundoNombre" TEXT NULL,
    "RemitentePrimerApellido" TEXT NOT NULL,
    "RemitenteSegundoApellido" TEXT NULL,
    "RemitenteCiudadId" INTEGER NOT NULL,
    "RemitenteDireccion" TEXT NOT NULL,
    "RemitenteTelefono" TEXT NOT NULL,
    "DestinatarioTipoDocumento" INTEGER NOT NULL,
    "DestinatarioNumeroDocumento" TEXT NOT NULL,
    "DestinatarioPrimerNombre" TEXT NOT NULL,
    "DestinatarioSegundoNombre" TEXT NULL,
    "DestinatarioPrimerApellido" TEXT NOT NULL,
    "DestinatarioSegundoApellido" TEXT NULL,
    "DestinatarioCiudadId" INTEGER NOT NULL,
    "DestinatarioDireccion" TEXT NOT NULL,
    "DestinatarioTelefono" TEXT NOT NULL,
    "Largo" TEXT NOT NULL,
    "Ancho" TEXT NOT NULL,
    "Alto" TEXT NOT NULL,
    "VolumenM3" TEXT NOT NULL,
    "PesoKg" TEXT NOT NULL,
    "ValorDeclarado" TEXT NOT NULL,
    "ValorBruto" TEXT NOT NULL,
    "PorcentajeRecargo" TEXT NOT NULL,
    "CargoValorDeclarado" TEXT NOT NULL,
    "Subtotal" TEXT NOT NULL,
    "TasaIvaPorcentaje" TEXT NOT NULL,
    "Iva" TEXT NOT NULL,
    "TotalPagar" TEXT NOT NULL
);

CREATE TABLE "ParametrosNegocio" (
    "Codigo" TEXT NOT NULL CONSTRAINT "PK_ParametrosNegocio" PRIMARY KEY,
    "Valor" TEXT NOT NULL,
    "Descripcion" TEXT NOT NULL,
    "Unidad" TEXT NOT NULL
);

CREATE TABLE "RangosValorDeclarado" (
    "Id" INTEGER NOT NULL CONSTRAINT "PK_RangosValorDeclarado" PRIMARY KEY AUTOINCREMENT,
    "Codigo" TEXT NOT NULL,
    "LimiteInferior" TEXT NOT NULL,
    "LimiteSuperior" TEXT NOT NULL,
    "Porcentaje" TEXT NOT NULL,
    "Orden" INTEGER NOT NULL
);

CREATE TABLE "Usuarios" (
    "Id" INTEGER NOT NULL CONSTRAINT "PK_Usuarios" PRIMARY KEY AUTOINCREMENT,
    "NombreUsuario" TEXT NOT NULL,
    "NombreCompleto" TEXT NOT NULL,
    "Rol" TEXT NOT NULL,
    "HashContrasena" TEXT NOT NULL,
    "Activo" INTEGER NOT NULL,
    "FechaCreacionUtc" TEXT NOT NULL
);

CREATE UNIQUE INDEX "IX_Ciudades_CodigoDane" ON "Ciudades" ("CodigoDane");

CREATE UNIQUE INDEX "IX_Envios_NumeroRemesa" ON "Envios" ("NumeroRemesa");

CREATE UNIQUE INDEX "IX_RangosValorDeclarado_Codigo" ON "RangosValorDeclarado" ("Codigo");

CREATE UNIQUE INDEX "IX_Usuarios_NombreUsuario" ON "Usuarios" ("NombreUsuario");

INSERT INTO "__EFMigrationsHistory" ("MigrationId", "ProductVersion")
VALUES ('20261223163917_Inicial', '10.0.16');

COMMIT;

