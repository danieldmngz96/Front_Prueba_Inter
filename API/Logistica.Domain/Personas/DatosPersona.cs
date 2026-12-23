using Logistica.Domain.Comun;
using Logistica.Domain.Documentos;

namespace Logistica.Domain.Personas;

public sealed record DatosPersona
{
    public DocumentoIdentidad Documento { get; }
    public string PrimerNombre { get; }
    public string? SegundoNombre { get; }
    public string PrimerApellido { get; }
    public string? SegundoApellido { get; }
    public int CiudadId { get; }
    public string Direccion { get; }
    public string Telefono { get; }

    private DatosPersona(
        DocumentoIdentidad documento,
        string primerNombre,
        string? segundoNombre,
        string primerApellido,
        string? segundoApellido,
        int ciudadId,
        string direccion,
        string telefono)
    {
        Documento = documento;
        PrimerNombre = primerNombre;
        SegundoNombre = segundoNombre;
        PrimerApellido = primerApellido;
        SegundoApellido = segundoApellido;
        CiudadId = ciudadId;
        Direccion = direccion;
        Telefono = telefono;
    }

    public static DatosPersona Crear(
        DocumentoIdentidad documento,
        string? primerNombre,
        string? segundoNombre,
        string? primerApellido,
        string? segundoApellido,
        int ciudadId,
        string? direccion,
        string? telefono)
    {
        ArgumentNullException.ThrowIfNull(documento);

        var nombres = new[]
        {
            Obligatorio(primerNombre, PatronesDominio.SoloLetras, "PRIMER_NOMBRE_INVALIDO", "El primer nombre debe contener solo letras (mínimo 2 caracteres)."),
            Opcional(segundoNombre, PatronesDominio.SoloLetras, "SEGUNDO_NOMBRE_INVALIDO", "El segundo nombre debe contener solo letras (mínimo 2 caracteres)."),
            Obligatorio(primerApellido, PatronesDominio.SoloLetras, "PRIMER_APELLIDO_INVALIDO", "El primer apellido debe contener solo letras (mínimo 2 caracteres)."),
            Opcional(segundoApellido, PatronesDominio.SoloLetras, "SEGUNDO_APELLIDO_INVALIDO", "El segundo apellido debe contener solo letras (mínimo 2 caracteres).")
        };

        if (ciudadId <= 0)
        {
            throw new DatosInvalidosException("CIUDAD_INVALIDA", "Debe seleccionar una ciudad válida.");
        }

        var direccionNormalizada = Obligatorio(direccion, PatronesDominio.Direccion, "DIRECCION_INVALIDA", "La dirección debe ser alfanumérica y puede incluir #, -, punto y espacios (5 a 120 caracteres).");
        var telefonoNormalizado = Obligatorio(telefono, PatronesDominio.Telefono, "TELEFONO_INVALIDO", "El teléfono debe contener solo números, sin espacios ni letras (7 a 10 dígitos).");

        return new DatosPersona(
            documento,
            nombres[0]!,
            nombres[1],
            nombres[2]!,
            nombres[3],
            ciudadId,
            direccionNormalizada,
            telefonoNormalizado);
    }

    private static string Obligatorio(string? valor, string patron, string codigo, string mensaje)
    {
        var normalizado = valor?.Trim();
        if (string.IsNullOrWhiteSpace(normalizado) || !PatronesDominio.Coincide(normalizado, patron))
        {
            throw new DatosInvalidosException(codigo, mensaje);
        }

        return normalizado;
    }

    private static string? Opcional(string? valor, string patron, string codigo, string mensaje)
    {
        var normalizado = valor?.Trim();
        if (string.IsNullOrWhiteSpace(normalizado))
        {
            return null;
        }

        if (!PatronesDominio.Coincide(normalizado, patron))
        {
            throw new DatosInvalidosException(codigo, mensaje);
        }

        return normalizado;
    }
}
