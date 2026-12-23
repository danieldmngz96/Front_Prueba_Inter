using System.Globalization;
using Microsoft.Extensions.Configuration;

namespace Logistica.Infrastructure.Seguridad;

public sealed class JwtOptions
{
    public const string Seccion = "Jwt";

    public string Issuer { get; init; } = string.Empty;
    public string Audience { get; init; } = string.Empty;
    public string SecretKey { get; init; } = string.Empty;
    public int ExpiracionMinutos { get; init; } = 60;

    public static JwtOptions Desde(IConfiguration configuration)
    {
        var seccion = configuration.GetSection(Seccion);
        var expiracion = int.TryParse(
            seccion["ExpiracionMinutos"],
            NumberStyles.Integer,
            CultureInfo.InvariantCulture,
            out var minutos)
            ? minutos
            : 60;

        return new JwtOptions
        {
            Issuer = seccion["Issuer"] ?? string.Empty,
            Audience = seccion["Audience"] ?? string.Empty,
            SecretKey = seccion["SecretKey"] ?? string.Empty,
            ExpiracionMinutos = expiracion
        };
    }
}
