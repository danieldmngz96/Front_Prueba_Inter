using Logistica.Domain.Comun;

namespace Logistica.Domain.Tarifas;

public sealed record ConfiguracionTarifaria
{
    public decimal TarifaBase { get; }
    public decimal PesoBaseKg { get; }
    public decimal ValorKgAdicional { get; }
    public decimal TopeValorDeclarado { get; }
    public decimal LimiteVolumetricoM3 { get; }
    public decimal TasaIvaPorcentaje { get; }
    public IReadOnlyList<RangoValorDeclarado> Rangos { get; }

    public ConfiguracionTarifaria(
        decimal tarifaBase,
        decimal pesoBaseKg,
        decimal valorKgAdicional,
        decimal topeValorDeclarado,
        decimal limiteVolumetricoM3,
        decimal tasaIvaPorcentaje,
        IEnumerable<RangoValorDeclarado> rangos)
    {
        if (tarifaBase < 0)
        {
            throw new ConfiguracionTarifariaInvalidaException("La tarifa base no puede ser negativa.");
        }

        if (pesoBaseKg <= 0)
        {
            throw new ConfiguracionTarifariaInvalidaException("El peso base debe ser mayor a cero.");
        }

        if (valorKgAdicional < 0)
        {
            throw new ConfiguracionTarifariaInvalidaException("El valor por kilogramo adicional no puede ser negativo.");
        }

        if (topeValorDeclarado <= 0)
        {
            throw new ConfiguracionTarifariaInvalidaException("El tope de valor declarado debe ser mayor a cero.");
        }

        if (limiteVolumetricoM3 <= 0)
        {
            throw new ConfiguracionTarifariaInvalidaException("El límite volumétrico debe ser mayor a cero.");
        }

        if (tasaIvaPorcentaje < 0)
        {
            throw new ConfiguracionTarifariaInvalidaException("La tasa de IVA no puede ser negativa.");
        }

        var lista = rangos?.OrderBy(r => r.LimiteInferior).ToList()
            ?? throw new ConfiguracionTarifariaInvalidaException("Debe configurar los rangos de valor declarado.");

        if (lista.Count == 0)
        {
            throw new ConfiguracionTarifariaInvalidaException("Debe configurar al menos un rango de valor declarado.");
        }

        for (var i = 1; i < lista.Count; i++)
        {
            if (lista[i - 1].LimiteSuperior > lista[i].LimiteInferior)
            {
                throw new ConfiguracionTarifariaInvalidaException("Los rangos de valor declarado no pueden superponerse.");
            }
        }

        TarifaBase = tarifaBase;
        PesoBaseKg = pesoBaseKg;
        ValorKgAdicional = valorKgAdicional;
        TopeValorDeclarado = topeValorDeclarado;
        LimiteVolumetricoM3 = limiteVolumetricoM3;
        TasaIvaPorcentaje = tasaIvaPorcentaje;
        Rangos = lista.AsReadOnly();
    }

    public RangoValorDeclarado? BuscarRango(decimal valorDeclarado)
    {
        return Rangos.FirstOrDefault(r => r.Contiene(valorDeclarado));
    }
}
