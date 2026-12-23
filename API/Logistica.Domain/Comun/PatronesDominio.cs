using System.Text.RegularExpressions;

namespace Logistica.Domain.Comun;

public static class PatronesDominio
{
    public const string SoloLetras = @"^[\p{L}]{2,60}$";
    public const string NumericoDocumento = @"^\d{5,15}$";
    public const string AlfanumericoDocumento = @"^[A-Za-z0-9]{5,15}$";
    public const string Telefono = @"^\d{7,10}$";
    public const string Direccion = @"^(?=.*[\p{L}0-9])[\p{L}0-9#.\-\s]{5,120}$";

    private static readonly TimeSpan TiempoLimite = TimeSpan.FromSeconds(1);

    public static bool Coincide(string valor, string patron)
    {
        return Regex.IsMatch(valor, patron, RegexOptions.CultureInvariant, TiempoLimite);
    }

    public static bool EsSoloLetras(string? valor)
    {
        return !string.IsNullOrWhiteSpace(valor) && Coincide(valor, SoloLetras);
    }

    public static bool EsTelefonoValido(string? valor)
    {
        return !string.IsNullOrWhiteSpace(valor) && Coincide(valor, Telefono);
    }

    public static bool EsDireccionValida(string? valor)
    {
        return !string.IsNullOrWhiteSpace(valor) && Coincide(valor, Direccion);
    }
}
