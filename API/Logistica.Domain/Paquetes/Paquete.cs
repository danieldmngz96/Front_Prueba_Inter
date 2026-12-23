using Logistica.Domain.Comun;

namespace Logistica.Domain.Paquetes;

public sealed record Paquete
{
    public decimal Largo { get; }
    public decimal Ancho { get; }
    public decimal Alto { get; }
    public decimal Peso { get; }
    public decimal ValorDeclarado { get; }
    public decimal Volumen { get; }

    private Paquete(decimal largo, decimal ancho, decimal alto, decimal peso, decimal valorDeclarado)
    {
        Largo = largo;
        Ancho = ancho;
        Alto = alto;
        Peso = peso;
        ValorDeclarado = valorDeclarado;
        Volumen = decimal.Round(largo * ancho * alto, 6, MidpointRounding.AwayFromZero);
    }

    public static Paquete Crear(decimal largo, decimal ancho, decimal alto, decimal peso, decimal valorDeclarado)
    {
        if (largo <= 0 || ancho <= 0 || alto <= 0)
        {
            throw new DatosInvalidosException("DIMENSIONES_INVALIDAS", "El largo, ancho y alto deben ser mayores a cero.");
        }

        if (peso <= 0)
        {
            throw new DatosInvalidosException("PESO_INVALIDO", "El peso debe ser mayor a cero.");
        }

        if (valorDeclarado <= 0)
        {
            throw new DatosInvalidosException("VALOR_DECLARADO_INVALIDO", "El valor declarado debe ser mayor a cero.");
        }

        return new Paquete(largo, ancho, alto, peso, valorDeclarado);
    }
}
