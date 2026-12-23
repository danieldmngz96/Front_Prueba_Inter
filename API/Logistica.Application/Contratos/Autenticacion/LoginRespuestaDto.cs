namespace Logistica.Application.Contratos.Autenticacion;

public sealed class LoginRespuestaDto
{
    public string Token { get; set; } = string.Empty;
    public DateTime ExpiraEnUtc { get; set; }
    public UsuarioSesionDto Usuario { get; set; } = new();
}

public sealed class UsuarioSesionDto
{
    public string Usuario { get; set; } = string.Empty;
    public string NombreCompleto { get; set; } = string.Empty;
    public string Rol { get; set; } = string.Empty;
}
