using Logistica.Application.Puertos.Salida;
using Logistica.Infrastructure.Persistencia;
using Microsoft.EntityFrameworkCore.Storage;

namespace Logistica.Infrastructure.Repositorios;

public sealed class UnidadDeTrabajo : IUnidadDeTrabajo
{
    private readonly LogisticaDbContext _db;
    private IDbContextTransaction? _transaccion;

    public UnidadDeTrabajo(LogisticaDbContext db)
    {
        _db = db;
    }

    public async Task IniciarTransaccionAsync(CancellationToken cancellationToken)
    {
        if (_transaccion is not null)
        {
            throw new InvalidOperationException("Ya existe una transacción activa.");
        }

        _transaccion = await _db.Database.BeginTransactionAsync(cancellationToken);
    }

    public async Task GuardarCambiosAsync(CancellationToken cancellationToken)
    {
        await _db.SaveChangesAsync(cancellationToken);
    }

    public async Task ConfirmarTransaccionAsync(CancellationToken cancellationToken)
    {
        if (_transaccion is null)
        {
            return;
        }

        await _transaccion.CommitAsync(cancellationToken);
        await _transaccion.DisposeAsync();
        _transaccion = null;
    }

    public async Task RevertirTransaccionAsync(CancellationToken cancellationToken)
    {
        if (_transaccion is null)
        {
            return;
        }

        try
        {
            await _transaccion.RollbackAsync(cancellationToken);
        }
        finally
        {
            await _transaccion.DisposeAsync();
            _transaccion = null;
        }
    }
}
