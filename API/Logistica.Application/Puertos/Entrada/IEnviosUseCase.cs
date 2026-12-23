using Logistica.Application.Contratos.Envios;

namespace Logistica.Application.Puertos.Entrada;

public interface IEnviosUseCase
{
    Task<EnvioDto> RegistrarAsync(RegistrarEnvioSolicitudDto solicitud, string usuarioActual, CancellationToken cancellationToken);
    Task<IReadOnlyList<EnvioDto>> ListarAsync(CancellationToken cancellationToken);
    Task<EnvioDto> ObtenerPorRemesaAsync(long numeroRemesa, CancellationToken cancellationToken);
}
