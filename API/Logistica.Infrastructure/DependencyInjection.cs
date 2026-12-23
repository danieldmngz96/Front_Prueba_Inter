using Logistica.Application.Puertos.Salida;
using Logistica.Infrastructure.Persistencia;
using Logistica.Infrastructure.Repositorios;
using Logistica.Infrastructure.Seguridad;
using Logistica.Infrastructure.Semilla;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Logistica.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration,
        string contentRootPath)
    {
        var cadenaConexion = configuration.GetConnectionString("DefaultConnection") ?? "Data Source=logistica.db";
        var builderConexion = new SqliteConnectionStringBuilder(cadenaConexion);

        if (!Path.IsPathRooted(builderConexion.DataSource))
        {
            builderConexion.DataSource = Path.GetFullPath(Path.Combine(contentRootPath, builderConexion.DataSource));
        }

        var directorio = Path.GetDirectoryName(builderConexion.DataSource);
        if (!string.IsNullOrWhiteSpace(directorio))
        {
            Directory.CreateDirectory(directorio);
        }

        services.AddDbContext<LogisticaDbContext>(options => options.UseSqlite(builderConexion.ConnectionString));

        services.AddScoped<IConfiguracionTarifariaRepository, ConfiguracionTarifariaRepositorio>();
        services.AddScoped<ICiudadRepository, CiudadRepositorio>();
        services.AddScoped<IUsuarioRepository, UsuarioRepositorio>();
        services.AddScoped<IEnvioRepository, EnvioRepositorio>();
        services.AddScoped<IConsecutivoRemesaRepository, ConsecutivoRemesaRepositorio>();
        services.AddScoped<IUnidadDeTrabajo, UnidadDeTrabajo>();
        services.AddScoped<SembradorDatos>();
        services.AddScoped<InicializadorBaseDatos>();

        services.AddSingleton<IPasswordHasher, Pbkdf2PasswordHasher>();
        var jwtOptions = JwtOptions.Desde(configuration);
        services.AddSingleton(jwtOptions);
        services.AddSingleton<IGeneradorTokenJwt, JwtTokenService>();

        return services;
    }
}
