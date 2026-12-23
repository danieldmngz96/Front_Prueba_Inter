namespace Logistica.Application.Puertos.Salida;

public interface IConsecutivoRemesaRepository
{
    Task<long> ObtenerSiguienteAsync(CancellationToken cancellationToken);
}
