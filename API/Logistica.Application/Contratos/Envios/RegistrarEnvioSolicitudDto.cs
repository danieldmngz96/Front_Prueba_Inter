using System.ComponentModel.DataAnnotations;

namespace Logistica.Application.Contratos.Envios;

public sealed class RegistrarEnvioSolicitudDto
{
    [Required(ErrorMessage = "Los datos del remitente son obligatorios.")]
    public PersonaSolicitudDto? Remitente { get; set; }

    [Required(ErrorMessage = "Los datos del destinatario son obligatorios.")]
    public PersonaSolicitudDto? Destinatario { get; set; }

    [Required(ErrorMessage = "Los datos del paquete son obligatorios.")]
    public PaqueteSolicitudDto? Paquete { get; set; }
}
