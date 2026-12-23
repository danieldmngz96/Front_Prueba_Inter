using Logistica.Domain.Tarifas;

namespace Logistica.Application.Puertos.Salida;

public interface IConfiguracionTarifariaRepository
{
    Task<ConfiguracionTarifaria> ObtenerAsync(CancellationToken cancellationToken);
}
