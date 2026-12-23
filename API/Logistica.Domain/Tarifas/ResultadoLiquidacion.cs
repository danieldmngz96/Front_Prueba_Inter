namespace Logistica.Domain.Tarifas;

public sealed record ResultadoLiquidacion(
    decimal ValorBruto,
    decimal PorcentajeRecargo,
    decimal CargoValorDeclarado,
    decimal Subtotal,
    decimal TasaIvaPorcentaje,
    decimal Iva,
    decimal TotalPagar);
