using Logistica.Application.Contratos.Configuracion;

namespace Logistica.Application.Puertos.Salida;

public interface ICiudadRepository
{
    Task<bool> ExisteAsync(int ciudadId, CancellationToken cancellationToken);
    Task<IReadOnlyList<CiudadDto>> ListarAsync(CancellationToken cancellationToken);
}
