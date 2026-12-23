using Logistica.Application.Contratos.Configuracion;
using Logistica.Application.Contratos.Envios;
using Logistica.Application.Puertos.Salida;
using Logistica.Domain.Envios;
using Logistica.Infrastructure.Mapeos;
using Logistica.Infrastructure.Persistencia;
using Logistica.Infrastructure.Persistencia.Entidades;
using Microsoft.EntityFrameworkCore;

namespace Logistica.Infrastructure.Repositorios;

public sealed class EnvioRepositorio : IEnvioRepository
{
    private readonly LogisticaDbContext _db;

    public EnvioRepositorio(LogisticaDbContext db)
    {
        _db = db;
    }

    public async Task AgregarAsync(Envio envio, CancellationToken cancellationToken)
    {
        var entidad = EnvioMapeador.AEntidad(envio);
        await _db.Envios.AddAsync(entidad, cancellationToken);
    }

    public async Task<EnvioDto?> ObtenerPorRemesaAsync(long numeroRemesa, CancellationToken cancellationToken)
    {
        var entidad = await _db.Envios
            .AsNoTracking()
            .FirstOrDefaultAsync(e => e.NumeroRemesa == numeroRemesa, cancellationToken);

        if (entidad is null)
        {
            return null;
        }

        var ciudades = await ObtenerCiudadesAsync(cancellationToken);
        return EnvioMapeador.ADto(entidad, ciudades);
    }

    public async Task<IReadOnlyList<EnvioDto>> ListarAsync(CancellationToken cancellationToken)
    {
        var entidades = await _db.Envios
            .AsNoTracking()
            .OrderByDescending(e => e.NumeroRemesa)
            .ToListAsync(cancellationToken);

        var ciudades = await ObtenerCiudadesAsync(cancellationToken);
        return entidades.Select(e => EnvioMapeador.ADto(e, ciudades)).ToList();
    }

    private async Task<Dictionary<int, CiudadDto>> ObtenerCiudadesAsync(CancellationToken cancellationToken)
    {
        var ciudades = await _db.Ciudades.AsNoTracking().ToListAsync(cancellationToken);
        return ciudades.ToDictionary(
            c => c.Id,
            c => new CiudadDto { Id = c.Id, Nombre = c.Nombre, Departamento = c.Departamento });
    }
}
