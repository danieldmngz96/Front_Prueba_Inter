namespace Logistica.Application.Excepciones;

public sealed class NoEncontradoException : Exception
{
    public string Codigo { get; }

    public NoEncontradoException(string codigo, string mensaje) : base(mensaje)
    {
        Codigo = codigo;
    }
}

public sealed class CredencialesInvalidasException : Exception
{
    public string Codigo { get; }

    public CredencialesInvalidasException(string mensaje, string codigo = "CREDENCIALES_INVALIDAS") : base(mensaje)
    {
        Codigo = codigo;
    }
}

public sealed class ValidacionAplicacionException : Exception
{
    public string Codigo { get; }

    public ValidacionAplicacionException(string codigo, string mensaje) : base(mensaje)
    {
        Codigo = codigo;
    }
}

public sealed class AccesoDenegadoException : Exception
{
    public string Codigo { get; }

    public AccesoDenegadoException(string codigo, string mensaje) : base(mensaje)
    {
        Codigo = codigo;
    }
}
