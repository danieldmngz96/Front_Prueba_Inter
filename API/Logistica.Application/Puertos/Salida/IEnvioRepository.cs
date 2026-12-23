using Logistica.Application.Contratos.Envios;
using Logistica.Domain.Envios;

namespace Logistica.Application.Puertos.Salida;

public interface IEnvioRepository
{
    Task AgregarAsync(Envio envio, CancellationToken cancellationToken);
    Task<EnvioDto?> ObtenerPorRemesaAsync(long numeroRemesa, CancellationToken cancellationToken);
    Task<IReadOnlyList<EnvioDto>> ListarAsync(CancellationToken cancellationToken);
}
