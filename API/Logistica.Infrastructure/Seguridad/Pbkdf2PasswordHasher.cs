using System.Security.Cryptography;
using Logistica.Application.Puertos.Salida;

namespace Logistica.Infrastructure.Seguridad;

public sealed class Pbkdf2PasswordHasher : IPasswordHasher
{
    private const string Prefijo = "PBKDF2-SHA256";
    private const int IteracionesPorDefecto = 210_000;
    private const int TamanoSal = 16;
    private const int TamanoHash = 32;

    public string Hashear(string contrasena)
    {
        if (string.IsNullOrEmpty(contrasena))
        {
            throw new ArgumentException("La contraseña no puede estar vacía.", nameof(contrasena));
        }

        var sal = RandomNumberGenerator.GetBytes(TamanoSal);
        var hash = Rfc2898DeriveBytes.Pbkdf2(contrasena, sal, IteracionesPorDefecto, HashAlgorithmName.SHA256, TamanoHash);
        return $"{Prefijo}${IteracionesPorDefecto}${Convert.ToBase64String(sal)}${Convert.ToBase64String(hash)}";
    }

    public bool Verificar(string contrasena, string hashAlmacenado)
    {
        if (string.IsNullOrEmpty(contrasena) || string.IsNullOrWhiteSpace(hashAlmacenado))
        {
            return false;
        }

        var partes = hashAlmacenado.Split('$');
        if (partes.Length != 4 || !string.Equals(partes[0], Prefijo, StringComparison.Ordinal))
        {
            return false;
        }

        if (!int.TryParse(partes[1], out var iteraciones) || iteraciones <= 0)
        {
            return false;
        }

        byte[] sal;
        byte[] hashEsperado;
        try
        {
            sal = Convert.FromBase64String(partes[2]);
            hashEsperado = Convert.FromBase64String(partes[3]);
        }
        catch (FormatException)
        {
            return false;
        }

        if (sal.Length == 0 || hashEsperado.Length == 0)
        {
            return false;
        }

        var hashCalculado = Rfc2898DeriveBytes.Pbkdf2(contrasena, sal, iteraciones, HashAlgorithmName.SHA256, hashEsperado.Length);
        return CryptographicOperations.FixedTimeEquals(hashCalculado, hashEsperado);
    }
}
