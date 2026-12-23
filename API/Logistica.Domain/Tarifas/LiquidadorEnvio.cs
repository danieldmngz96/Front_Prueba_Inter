using Logistica.Domain.Paquetes;

namespace Logistica.Domain.Tarifas;

public static class LiquidadorEnvio
{
    public static ResultadoLiquidacion Liquidar(Paquete paquete, ConfiguracionTarifaria configuracion)
    {
        ArgumentNullException.ThrowIfNull(paquete);
        ArgumentNullException.ThrowIfNull(configuracion);

        if (paquete.Volumen > configuracion.LimiteVolumetricoM3)
        {
            throw new VolumenExcedeLimiteException(paquete.Volumen, configuracion.LimiteVolumetricoM3);
        }

        if (paquete.ValorDeclarado > configuracion.TopeValorDeclarado)
        {
            throw new ValorDeclaradoExcedeTopeException(paquete.ValorDeclarado, configuracion.TopeValorDeclarado);
        }

        var rango = configuracion.BuscarRango(paquete.ValorDeclarado)
            ?? throw new RangoValorDeclaradoNoConfiguradoException(paquete.ValorDeclarado);

        var kilogramosAdicionales = Math.Max(0m, paquete.Peso - configuracion.PesoBaseKg);
        var valorBruto = Redondear(configuracion.TarifaBase + kilogramosAdicionales * configuracion.ValorKgAdicional);
        var cargoValorDeclarado = Redondear(valorBruto * rango.Porcentaje / 100m);
        var subtotal = valorBruto + cargoValorDeclarado;
        var iva = Redondear(subtotal * configuracion.TasaIvaPorcentaje / 100m);
        var totalPagar = subtotal + iva;

        return new ResultadoLiquidacion(
            valorBruto,
            rango.Porcentaje,
            cargoValorDeclarado,
            subtotal,
            configuracion.TasaIvaPorcentaje,
            iva,
            totalPagar);
    }

    private static decimal Redondear(decimal valor)
    {
        return decimal.Round(valor, 2, MidpointRounding.AwayFromZero);
    }
}
