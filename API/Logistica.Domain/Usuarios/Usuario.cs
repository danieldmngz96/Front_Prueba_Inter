namespace Logistica.Domain.Usuarios;

public sealed class Usuario
{
    public int Id { get; }
    public string NombreUsuario { get; }
    public string NombreCompleto { get; }
    public string Rol { get; }
    public string HashContrasena { get; }
    public bool Activo { get; }

    public Usuario(int id, string nombreUsuario, string nombreCompleto, string rol, string hashContrasena, bool activo)
    {
        Id = id;
        NombreUsuario = nombreUsuario;
        NombreCompleto = nombreCompleto;
        Rol = rol;
        HashContrasena = hashContrasena;
        Activo = activo;
    }
}
