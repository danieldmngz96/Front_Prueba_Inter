namespace Logistica.Domain.Comun;

public abstract class ReglaNegocioException : Exception
{
    public string Codigo { get; }

    protected ReglaNegocioException(string codigo, string mensaje) : base(mensaje)
    {
        Codigo = codigo;
    }
}

public sealed class DatosInvalidosException : Exception
{
    public string Codigo { get; }

    public DatosInvalidosException(string codigo, string mensaje) : base(mensaje)
    {
        Codigo = codigo;
    }
}

public sealed class ConfiguracionTarifariaInvalidaException : Exception
{
    public ConfiguracionTarifariaInvalidaException(string mensaje) : base(mensaje)
    {
    }
}
