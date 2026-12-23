using Logistica.Domain.Usuarios;

namespace Logistica.Application.Puertos.Salida;

public interface IUsuarioRepository
{
    Task<Usuario?> ObtenerPorNombreUsuarioAsync(string nombreUsuario, CancellationToken cancellationToken);
}
