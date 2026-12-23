using Logistica.Application.Contratos.Autenticacion;

namespace Logistica.Application.Puertos.Entrada;

public interface IAutenticacionUseCase
{
    Task<LoginRespuestaDto> LoginAsync(LoginSolicitudDto solicitud, CancellationToken cancellationToken);
}
