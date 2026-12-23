using Logistica.Application.Contratos.Configuracion;
using Logistica.Application.Puertos.Salida;
using Logistica.Infrastructure.Persistencia;
using Microsoft.EntityFrameworkCore;

namespace Logistica.Infrastructure.Repositorios;

public sealed class CiudadRepositorio : ICiudadRepository
{
    private readonly LogisticaDbContext _db;

    public CiudadRepositorio(LogisticaDbContext db)
    {
        _db = db;
    }

    public async Task<bool> ExisteAsync(int ciudadId, CancellationToken cancellationToken)
    {
        return await _db.Ciudades.AsNoTracking().AnyAsync(c => c.Id == ciudadId, cancellationToken);
    }

    public async Task<IReadOnlyList<CiudadDto>> ListarAsync(CancellationToken cancellationToken)
    {
        return await _db.Ciudades
            .AsNoTracking()
            .OrderBy(c => c.Nombre)
            .Select(c => new CiudadDto
            {
                Id = c.Id,
                Nombre = c.Nombre,
                Departamento = c.Departamento
            })
            .ToListAsync(cancellationToken);
    }
}
