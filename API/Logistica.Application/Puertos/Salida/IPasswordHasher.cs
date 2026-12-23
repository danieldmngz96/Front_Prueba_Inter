namespace Logistica.Application.Puertos.Salida;

public interface IPasswordHasher
{
    string Hashear(string contrasena);
    bool Verificar(string contrasena, string hashAlmacenado);
}
