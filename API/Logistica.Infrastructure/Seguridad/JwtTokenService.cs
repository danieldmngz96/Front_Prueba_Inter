using System.Globalization;
using System.Security.Claims;
using System.Text;
using Logistica.Application.Puertos.Salida;
using Logistica.Domain.Usuarios;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace Logistica.Infrastructure.Seguridad;

public sealed class JwtTokenService : IGeneradorTokenJwt
{
    private readonly JwtOptions _options;

    public JwtTokenService(JwtOptions options)
    {
        _options = options;
    }

    public TokenJwt Generar(Usuario usuario)
    {
        ArgumentNullException.ThrowIfNull(usuario);

        if (string.IsNullOrWhiteSpace(_options.Issuer) ||
            string.IsNullOrWhiteSpace(_options.Audience) ||
            string.IsNullOrWhiteSpace(_options.SecretKey))
        {
            throw new InvalidOperationException("La configuración JWT está incompleta.");
        }

        if (Encoding.UTF8.GetByteCount(_options.SecretKey) < 32)
        {
            throw new InvalidOperationException("La clave secreta JWT debe tener al menos 32 bytes para HS256.");
        }

        if (_options.ExpiracionMinutos <= 0)
        {
            throw new InvalidOperationException("La expiración del token JWT debe ser mayor a cero minutos.");
        }

        var ahora = DateTime.UtcNow;
        var expira = ahora.AddMinutes(_options.ExpiracionMinutos);

        var descriptor = new SecurityTokenDescriptor
        {
            Issuer = _options.Issuer,
            Audience = _options.Audience,
            NotBefore = ahora,
            IssuedAt = ahora,
            Expires = expira,
            Subject = new ClaimsIdentity(
            [
                new Claim("sub", usuario.Id.ToString(CultureInfo.InvariantCulture)),
                new Claim("unique_name", usuario.NombreUsuario),
                new Claim("name", usuario.NombreCompleto),
                new Claim("role", usuario.Rol),
                new Claim("jti", Guid.NewGuid().ToString("N"))
            ]),
            SigningCredentials = new SigningCredentials(
                new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_options.SecretKey)),
                SecurityAlgorithms.HmacSha256)
        };

        var handler = new JsonWebTokenHandler();
        var token = handler.CreateToken(descriptor);
        return new TokenJwt(token, expira);
    }
}
