using Logistica.Infrastructure.Persistencia;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Logistica.Infrastructure.Semilla;

public sealed class InicializadorBaseDatos
{
    private readonly LogisticaDbContext _db;
    private readonly SembradorDatos _sembrador;
    private readonly ILogger<InicializadorBaseDatos> _logger;

    public InicializadorBaseDatos(LogisticaDbContext db, SembradorDatos sembrador, ILogger<InicializadorBaseDatos> logger)
    {
        _db = db;
        _sembrador = sembrador;
        _logger = logger;
    }

    public async Task InicializarAsync(CancellationToken cancellationToken = default)
    {
        _logger.LogInformation("Aplicando migraciones pendientes de SQLite...");
        await _db.Database.MigrateAsync(cancellationToken);
        await _sembrador.SembrarAsync(cancellationToken);
        _logger.LogInformation("Base de datos lista.");
    }
}
