using Logistica.Domain.Comun;

namespace Logistica.Domain.Tarifas;

public sealed record RangoValorDeclarado
{
    public string Codigo { get; }
    public decimal LimiteInferior { get; }
    public decimal LimiteSuperior { get; }
    public decimal Porcentaje { get; }
    public int Orden { get; }

    public RangoValorDeclarado(string codigo, decimal limiteInferior, decimal limiteSuperior, decimal porcentaje, int orden = 0)
    {
        if (string.IsNullOrWhiteSpace(codigo))
        {
            throw new ConfiguracionTarifariaInvalidaException("Todo rango de valor declarado debe tener un código.");
        }

        if (limiteSuperior <= limiteInferior)
        {
            throw new ConfiguracionTarifariaInvalidaException($"El rango {codigo} tiene límites inválidos: {limiteInferior} - {limiteSuperior}.");
        }

        if (porcentaje < 0)
        {
            throw new ConfiguracionTarifariaInvalidaException($"El porcentaje del rango {codigo} no puede ser negativo.");
        }

        Codigo = codigo;
        LimiteInferior = limiteInferior;
        LimiteSuperior = limiteSuperior;
        Porcentaje = porcentaje;
        Orden = orden;
    }

    public bool Contiene(decimal valor)
    {
        return valor > LimiteInferior && valor <= LimiteSuperior;
    }
}
