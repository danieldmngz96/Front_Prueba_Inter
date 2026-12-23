using Logistica.Application.Puertos.Salida;
using Logistica.Domain.Usuarios;
using Logistica.Infrastructure.Persistencia;
using Microsoft.EntityFrameworkCore;

namespace Logistica.Infrastructure.Repositorios;

public sealed class UsuarioRepositorio : IUsuarioRepository
{
    private readonly LogisticaDbContext _db;

    public UsuarioRepositorio(LogisticaDbContext db)
    {
        _db = db;
    }

    public async Task<Usuario?> ObtenerPorNombreUsuarioAsync(string nombreUsuario, CancellationToken cancellationToken)
    {
        var entidad = await _db.Usuarios
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.NombreUsuario == nombreUsuario, cancellationToken);

        return entidad is null
            ? null
            : new Usuario(
                entidad.Id,
                entidad.NombreUsuario,
                entidad.NombreCompleto,
                entidad.Rol,
                entidad.HashContrasena,
                entidad.Activo);
    }
}
