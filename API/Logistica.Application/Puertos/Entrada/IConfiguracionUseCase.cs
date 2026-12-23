using Logistica.Application.Contratos.Configuracion;

namespace Logistica.Application.Puertos.Entrada;

public interface IConfiguracionUseCase
{
    Task<ConfiguracionTarifariaDto> ObtenerTarifasAsync(CancellationToken cancellationToken);
    Task<IReadOnlyList<CiudadDto>> ListarCiudadesAsync(CancellationToken cancellationToken);
}
