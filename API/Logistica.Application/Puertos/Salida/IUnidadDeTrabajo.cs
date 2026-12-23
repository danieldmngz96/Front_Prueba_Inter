namespace Logistica.Application.Puertos.Salida;

public interface IUnidadDeTrabajo
{
    Task IniciarTransaccionAsync(CancellationToken cancellationToken);
    Task GuardarCambiosAsync(CancellationToken cancellationToken);
    Task ConfirmarTransaccionAsync(CancellationToken cancellationToken);
    Task RevertirTransaccionAsync(CancellationToken cancellationToken);
}
