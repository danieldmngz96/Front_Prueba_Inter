using Logistica.Infrastructure.Persistencia.Entidades;
using Microsoft.EntityFrameworkCore;

namespace Logistica.Infrastructure.Persistencia;

public sealed class LogisticaDbContext : DbContext
{
    public DbSet<ParametroNegocioEntity> ParametrosNegocio => Set<ParametroNegocioEntity>();
    public DbSet<RangoValorDeclaradoEntity> RangosValorDeclarado => Set<RangoValorDeclaradoEntity>();
    public DbSet<CiudadEntity> Ciudades => Set<CiudadEntity>();
    public DbSet<UsuarioEntity> Usuarios => Set<UsuarioEntity>();
    public DbSet<ConsecutivoEntity> Consecutivos => Set<ConsecutivoEntity>();
    public DbSet<EnvioEntity> Envios => Set<EnvioEntity>();

    public LogisticaDbContext(DbContextOptions<LogisticaDbContext> options) : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ParametroNegocioEntity>(entidad =>
        {
            entidad.ToTable("ParametrosNegocio");
            entidad.HasKey(e => e.Codigo);
            entidad.Property(e => e.Codigo).HasMaxLength(60);
            entidad.Property(e => e.Descripcion).HasMaxLength(240);
            entidad.Property(e => e.Unidad).HasMaxLength(20);
            entidad.Property(e => e.Valor).HasPrecision(18, 4);
        });

        modelBuilder.Entity<RangoValorDeclaradoEntity>(entidad =>
        {
            entidad.ToTable("RangosValorDeclarado");
            entidad.HasKey(e => e.Id);
            entidad.Property(e => e.Codigo).HasMaxLength(40).IsRequired();
            entidad.HasIndex(e => e.Codigo).IsUnique();
            entidad.Property(e => e.LimiteInferior).HasPrecision(18, 2);
            entidad.Property(e => e.LimiteSuperior).HasPrecision(18, 2);
            entidad.Property(e => e.Porcentaje).HasPrecision(8, 2);
        });

        modelBuilder.Entity<CiudadEntity>(entidad =>
        {
            entidad.ToTable("Ciudades");
            entidad.HasKey(e => e.Id);
            entidad.Property(e => e.CodigoDane).HasMaxLength(10).IsRequired();
            entidad.HasIndex(e => e.CodigoDane).IsUnique();
            entidad.Property(e => e.Nombre).HasMaxLength(120).IsRequired();
            entidad.Property(e => e.Departamento).HasMaxLength(120).IsRequired();
        });

        modelBuilder.Entity<UsuarioEntity>(entidad =>
        {
            entidad.ToTable("Usuarios");
            entidad.HasKey(e => e.Id);
            entidad.Property(e => e.NombreUsuario).HasMaxLength(60).IsRequired();
            entidad.HasIndex(e => e.NombreUsuario).IsUnique();
            entidad.Property(e => e.NombreCompleto).HasMaxLength(180).IsRequired();
            entidad.Property(e => e.Rol).HasMaxLength(60).IsRequired();
            entidad.Property(e => e.HashContrasena).HasMaxLength(400).IsRequired();
        });

        modelBuilder.Entity<ConsecutivoEntity>(entidad =>
        {
            entidad.ToTable("Consecutivos");
            entidad.HasKey(e => e.Nombre);
            entidad.Property(e => e.Nombre).HasMaxLength(60);
        });

        modelBuilder.Entity<EnvioEntity>(entidad =>
        {
            entidad.ToTable("Envios");
            entidad.HasKey(e => e.Id);
            entidad.HasIndex(e => e.NumeroRemesa).IsUnique();
            entidad.Property(e => e.UsuarioCreacion).HasMaxLength(60).IsRequired();
            entidad.Property(e => e.RemitenteNumeroDocumento).HasMaxLength(20).IsRequired();
            entidad.Property(e => e.RemitentePrimerNombre).HasMaxLength(80).IsRequired();
            entidad.Property(e => e.RemitenteSegundoNombre).HasMaxLength(80);
            entidad.Property(e => e.RemitentePrimerApellido).HasMaxLength(80).IsRequired();
            entidad.Property(e => e.RemitenteSegundoApellido).HasMaxLength(80);
            entidad.Property(e => e.RemitenteDireccion).HasMaxLength(160).IsRequired();
            entidad.Property(e => e.RemitenteTelefono).HasMaxLength(20).IsRequired();
            entidad.Property(e => e.DestinatarioNumeroDocumento).HasMaxLength(20).IsRequired();
            entidad.Property(e => e.DestinatarioPrimerNombre).HasMaxLength(80).IsRequired();
            entidad.Property(e => e.DestinatarioSegundoNombre).HasMaxLength(80);
            entidad.Property(e => e.DestinatarioPrimerApellido).HasMaxLength(80).IsRequired();
            entidad.Property(e => e.DestinatarioSegundoApellido).HasMaxLength(80);
            entidad.Property(e => e.DestinatarioDireccion).HasMaxLength(160).IsRequired();
            entidad.Property(e => e.DestinatarioTelefono).HasMaxLength(20).IsRequired();
            entidad.Property(e => e.Largo).HasPrecision(18, 6);
            entidad.Property(e => e.Ancho).HasPrecision(18, 6);
            entidad.Property(e => e.Alto).HasPrecision(18, 6);
            entidad.Property(e => e.VolumenM3).HasPrecision(18, 6);
            entidad.Property(e => e.PesoKg).HasPrecision(18, 3);
            entidad.Property(e => e.ValorDeclarado).HasPrecision(18, 2);
            entidad.Property(e => e.ValorBruto).HasPrecision(18, 2);
            entidad.Property(e => e.PorcentajeRecargo).HasPrecision(8, 2);
            entidad.Property(e => e.CargoValorDeclarado).HasPrecision(18, 2);
            entidad.Property(e => e.Subtotal).HasPrecision(18, 2);
            entidad.Property(e => e.TasaIvaPorcentaje).HasPrecision(8, 2);
            entidad.Property(e => e.Iva).HasPrecision(18, 2);
            entidad.Property(e => e.TotalPagar).HasPrecision(18, 2);
        });
    }
}
