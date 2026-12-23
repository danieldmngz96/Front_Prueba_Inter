using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Logistica.Infrastructure.Persistencia.Migraciones
{
    /// <inheritdoc />
    public partial class Inicial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Ciudades",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    CodigoDane = table.Column<string>(type: "TEXT", maxLength: 10, nullable: false),
                    Nombre = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                    Departamento = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Ciudades", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Consecutivos",
                columns: table => new
                {
                    Nombre = table.Column<string>(type: "TEXT", maxLength: 60, nullable: false),
                    UltimoValor = table.Column<long>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Consecutivos", x => x.Nombre);
                });

            migrationBuilder.CreateTable(
                name: "Envios",
                columns: table => new
                {
                    Id = table.Column<long>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    NumeroRemesa = table.Column<long>(type: "INTEGER", nullable: false),
                    FechaCreacionUtc = table.Column<DateTime>(type: "TEXT", nullable: false),
                    UsuarioCreacion = table.Column<string>(type: "TEXT", maxLength: 60, nullable: false),
                    RemitenteTipoDocumento = table.Column<int>(type: "INTEGER", nullable: false),
                    RemitenteNumeroDocumento = table.Column<string>(type: "TEXT", maxLength: 20, nullable: false),
                    RemitentePrimerNombre = table.Column<string>(type: "TEXT", maxLength: 80, nullable: false),
                    RemitenteSegundoNombre = table.Column<string>(type: "TEXT", maxLength: 80, nullable: true),
                    RemitentePrimerApellido = table.Column<string>(type: "TEXT", maxLength: 80, nullable: false),
                    RemitenteSegundoApellido = table.Column<string>(type: "TEXT", maxLength: 80, nullable: true),
                    RemitenteCiudadId = table.Column<int>(type: "INTEGER", nullable: false),
                    RemitenteDireccion = table.Column<string>(type: "TEXT", maxLength: 160, nullable: false),
                    RemitenteTelefono = table.Column<string>(type: "TEXT", maxLength: 20, nullable: false),
                    DestinatarioTipoDocumento = table.Column<int>(type: "INTEGER", nullable: false),
                    DestinatarioNumeroDocumento = table.Column<string>(type: "TEXT", maxLength: 20, nullable: false),
                    DestinatarioPrimerNombre = table.Column<string>(type: "TEXT", maxLength: 80, nullable: false),
                    DestinatarioSegundoNombre = table.Column<string>(type: "TEXT", maxLength: 80, nullable: true),
                    DestinatarioPrimerApellido = table.Column<string>(type: "TEXT", maxLength: 80, nullable: false),
                    DestinatarioSegundoApellido = table.Column<string>(type: "TEXT", maxLength: 80, nullable: true),
                    DestinatarioCiudadId = table.Column<int>(type: "INTEGER", nullable: false),
                    DestinatarioDireccion = table.Column<string>(type: "TEXT", maxLength: 160, nullable: false),
                    DestinatarioTelefono = table.Column<string>(type: "TEXT", maxLength: 20, nullable: false),
                    Largo = table.Column<decimal>(type: "TEXT", precision: 18, scale: 6, nullable: false),
                    Ancho = table.Column<decimal>(type: "TEXT", precision: 18, scale: 6, nullable: false),
                    Alto = table.Column<decimal>(type: "TEXT", precision: 18, scale: 6, nullable: false),
                    VolumenM3 = table.Column<decimal>(type: "TEXT", precision: 18, scale: 6, nullable: false),
                    PesoKg = table.Column<decimal>(type: "TEXT", precision: 18, scale: 3, nullable: false),
                    ValorDeclarado = table.Column<decimal>(type: "TEXT", precision: 18, scale: 2, nullable: false),
                    ValorBruto = table.Column<decimal>(type: "TEXT", precision: 18, scale: 2, nullable: false),
                    PorcentajeRecargo = table.Column<decimal>(type: "TEXT", precision: 8, scale: 2, nullable: false),
                    CargoValorDeclarado = table.Column<decimal>(type: "TEXT", precision: 18, scale: 2, nullable: false),
                    Subtotal = table.Column<decimal>(type: "TEXT", precision: 18, scale: 2, nullable: false),
                    TasaIvaPorcentaje = table.Column<decimal>(type: "TEXT", precision: 8, scale: 2, nullable: false),
                    Iva = table.Column<decimal>(type: "TEXT", precision: 18, scale: 2, nullable: false),
                    TotalPagar = table.Column<decimal>(type: "TEXT", precision: 18, scale: 2, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Envios", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ParametrosNegocio",
                columns: table => new
                {
                    Codigo = table.Column<string>(type: "TEXT", maxLength: 60, nullable: false),
                    Valor = table.Column<decimal>(type: "TEXT", precision: 18, scale: 4, nullable: false),
                    Descripcion = table.Column<string>(type: "TEXT", maxLength: 240, nullable: false),
                    Unidad = table.Column<string>(type: "TEXT", maxLength: 20, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ParametrosNegocio", x => x.Codigo);
                });

            migrationBuilder.CreateTable(
                name: "RangosValorDeclarado",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Codigo = table.Column<string>(type: "TEXT", maxLength: 40, nullable: false),
                    LimiteInferior = table.Column<decimal>(type: "TEXT", precision: 18, scale: 2, nullable: false),
                    LimiteSuperior = table.Column<decimal>(type: "TEXT", precision: 18, scale: 2, nullable: false),
                    Porcentaje = table.Column<decimal>(type: "TEXT", precision: 8, scale: 2, nullable: false),
                    Orden = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RangosValorDeclarado", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Usuarios",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    NombreUsuario = table.Column<string>(type: "TEXT", maxLength: 60, nullable: false),
                    NombreCompleto = table.Column<string>(type: "TEXT", maxLength: 180, nullable: false),
                    Rol = table.Column<string>(type: "TEXT", maxLength: 60, nullable: false),
                    HashContrasena = table.Column<string>(type: "TEXT", maxLength: 400, nullable: false),
                    Activo = table.Column<bool>(type: "INTEGER", nullable: false),
                    FechaCreacionUtc = table.Column<DateTime>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Usuarios", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Ciudades_CodigoDane",
                table: "Ciudades",
                column: "CodigoDane",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Envios_NumeroRemesa",
                table: "Envios",
                column: "NumeroRemesa",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RangosValorDeclarado_Codigo",
                table: "RangosValorDeclarado",
                column: "Codigo",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Usuarios_NombreUsuario",
                table: "Usuarios",
                column: "NombreUsuario",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Ciudades");

            migrationBuilder.DropTable(
                name: "Consecutivos");

            migrationBuilder.DropTable(
                name: "Envios");

            migrationBuilder.DropTable(
                name: "ParametrosNegocio");

            migrationBuilder.DropTable(
                name: "RangosValorDeclarado");

            migrationBuilder.DropTable(
                name: "Usuarios");
        }
    }
}
