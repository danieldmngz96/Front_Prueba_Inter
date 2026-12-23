using Logistica.Domain.Comun;

namespace Logistica.Domain.Documentos;

public sealed record DocumentoIdentidad
{
    public TipoDocumento Tipo { get; }
    public string Numero { get; }

    private DocumentoIdentidad(TipoDocumento tipo, string numero)
    {
        Tipo = tipo;
        Numero = numero;
    }

    public static DocumentoIdentidad Crear(TipoDocumento tipo, string? numero)
    {
        if (!Enum.IsDefined(tipo))
        {
            throw new DatosInvalidosException("TIPO_DOCUMENTO_INVALIDO", "El tipo de documento no es válido.");
        }

        var numeroNormalizado = numero?.Trim();
        if (!EsNumeroValido(tipo, numeroNormalizado))
        {
            var regla = EsNumerico(tipo)
                ? "debe contener únicamente entre 5 y 15 dígitos numéricos"
                : "debe ser alfanumérico y contener entre 5 y 15 caracteres";
            throw new DatosInvalidosException(
                "NUMERO_DOCUMENTO_INVALIDO",
                $"El número de documento para {tipo} {regla}.");
        }

        return new DocumentoIdentidad(tipo, numeroNormalizado!);
    }

    public static bool EsNumerico(TipoDocumento tipo)
    {
        return tipo is TipoDocumento.CC or TipoDocumento.NIT;
    }

    public static bool EsNumeroValido(TipoDocumento tipo, string? numero)
    {
        if (string.IsNullOrWhiteSpace(numero))
        {
            return false;
        }

        var patron = EsNumerico(tipo) ? PatronesDominio.NumericoDocumento : PatronesDominio.AlfanumericoDocumento;
        return PatronesDominio.Coincide(numero, patron);
    }
}
