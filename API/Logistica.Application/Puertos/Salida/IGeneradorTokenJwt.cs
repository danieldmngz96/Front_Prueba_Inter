using Logistica.Domain.Usuarios;

namespace Logistica.Application.Puertos.Salida;

public interface IGeneradorTokenJwt
{
    TokenJwt Generar(Usuario usuario);
}

public sealed record TokenJwt(string Token, DateTime ExpiraEnUtc);
