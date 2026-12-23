using Logistica.Application.CasosDeUso;
using Logistica.Application.Puertos.Entrada;
using Microsoft.Extensions.DependencyInjection;

namespace Logistica.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IAutenticacionUseCase, AutenticacionService>();
        services.AddScoped<IConfiguracionUseCase, ConfiguracionTarifariaService>();
        services.AddScoped<IEnviosUseCase, EnviosService>();
        return services;
    }
}
