using System.ComponentModel.DataAnnotations;
using Logistica.Domain.Comun;
using Logistica.Domain.Documentos;

namespace Logistica.Application.Contratos.Envios;

public sealed class PersonaSolicitudDto : IValidatableObject
{
    [Required(ErrorMessage = "El tipo de documento es obligatorio.")]
    [EnumDataType(typeof(TipoDocumento), ErrorMessage = "Tipo de documento inválido. Valores permitidos: CC, CE, NIT, Pasaporte.")]
    public TipoDocumento? TipoDocumento { get; set; }

    [Required(ErrorMessage = "El número de documento es obligatorio.")]
    [StringLength(15, MinimumLength = 5, ErrorMessage = "El número de documento debe tener entre 5 y 15 caracteres.")]
    public string NumeroDocumento { get; set; } = string.Empty;

    [Required(ErrorMessage = "El primer nombre es obligatorio.")]
    [RegularExpression(PatronesDominio.SoloLetras, ErrorMessage = "El primer nombre solo permite letras (incluye tildes y ñ), mínimo 2 caracteres.")]
    public string PrimerNombre { get; set; } = string.Empty;

    [RegularExpression(PatronesDominio.SoloLetras, ErrorMessage = "El segundo nombre solo permite letras (incluye tildes y ñ), mínimo 2 caracteres.")]
    public string? SegundoNombre { get; set; }

    [Required(ErrorMessage = "El primer apellido es obligatorio.")]
    [RegularExpression(PatronesDominio.SoloLetras, ErrorMessage = "El primer apellido solo permite letras (incluye tildes y ñ), mínimo 2 caracteres.")]
    public string PrimerApellido { get; set; } = string.Empty;

    [RegularExpression(PatronesDominio.SoloLetras, ErrorMessage = "El segundo apellido solo permite letras (incluye tildes y ñ), mínimo 2 caracteres.")]
    public string? SegundoApellido { get; set; }

    [Required(ErrorMessage = "La ciudad es obligatoria.")]
    [Range(1, int.MaxValue, ErrorMessage = "Debe seleccionar una ciudad válida.")]
    public int? CiudadId { get; set; }

    [Required(ErrorMessage = "La dirección es obligatoria.")]
    [RegularExpression(PatronesDominio.Direccion, ErrorMessage = "La dirección debe ser alfanumérica y puede incluir #, -, punto y espacios (5 a 120 caracteres).")]
    public string Direccion { get; set; } = string.Empty;

    [Required(ErrorMessage = "El teléfono es obligatorio.")]
    [RegularExpression(PatronesDominio.Telefono, ErrorMessage = "El teléfono debe contener solo números, sin espacios ni letras (7 a 10 dígitos).")]
    public string Telefono { get; set; } = string.Empty;

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (TipoDocumento is { } tipo && Enum.IsDefined(tipo) && !string.IsNullOrWhiteSpace(NumeroDocumento))
        {
            if (!DocumentoIdentidad.EsNumeroValido(tipo, NumeroDocumento))
            {
                var regla = DocumentoIdentidad.EsNumerico(tipo)
                    ? "solo dígitos numéricos (entre 5 y 15)"
                    : "alfanumérico (entre 5 y 15 caracteres)";
                yield return new ValidationResult(
                    $"El número de documento para {tipo} debe ser {regla}.",
                    [nameof(NumeroDocumento)]);
            }
        }
    }
}
