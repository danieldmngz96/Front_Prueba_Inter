using System.Data;
using Dapper;
using Logistica.Application.Puertos.Salida;
using Logistica.Infrastructure.Persistencia;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace Logistica.Infrastructure.Repositorios;

public sealed class ConsecutivoRemesaRepositorio : IConsecutivoRemesaRepository
{
    private const string NombreConsecutivo = "REMESA";

    private const string SqlSiguienteRemesa = """
        UPDATE Consecutivos
        SET UltimoValor = UltimoValor + 1
        WHERE Nombre = @Nombre
        RETURNING UltimoValor;
        """;

    private readonly LogisticaDbContext _db;

    public ConsecutivoRemesaRepositorio(LogisticaDbContext db)
    {
        _db = db;
    }

    public async Task<long> ObtenerSiguienteAsync(CancellationToken cancellationToken)
    {
        var conexion = _db.Database.GetDbConnection();
        if (conexion.State != ConnectionState.Open)
        {
            await conexion.OpenAsync(cancellationToken);
        }

        var transaccion = _db.Database.CurrentTransaction?.GetDbTransaction();
        var comando = new CommandDefinition(
            SqlSiguienteRemesa,
            new { Nombre = NombreConsecutivo },
            transaccion,
            cancellationToken: cancellationToken);

        var siguiente = await conexion.ExecuteScalarAsync<long?>(comando);
        return siguiente ?? throw new InvalidOperationException("No existe el consecutivo de remesa en la base de datos.");
    }
}
