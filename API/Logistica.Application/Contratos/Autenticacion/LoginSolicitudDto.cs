using System.ComponentModel.DataAnnotations;

namespace Logistica.Application.Contratos.Autenticacion;

public sealed class LoginSolicitudDto
{
    [Required(ErrorMessage = "El usuario es obligatorio.")]
    [StringLength(50, MinimumLength = 2, ErrorMessage = "El usuario debe tener entre 2 y 50 caracteres.")]
    public string Usuario { get; set; } = string.Empty;

    [Required(ErrorMessage = "La contraseña es obligatoria.")]
    [StringLength(100, MinimumLength = 1, ErrorMessage = "La contraseña no es válida.")]
    public string Password { get; set; } = string.Empty;
}
