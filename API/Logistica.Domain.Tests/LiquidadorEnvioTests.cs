using Logistica.Domain.Comun;
using Logistica.Domain.Paquetes;
using Logistica.Domain.Tarifas;

namespace Logistica.Domain.Tests;

public class LiquidadorEnvioTests
{
    private static ConfiguracionTarifaria CrearConfiguracion()
    {
        return new ConfiguracionTarifaria(
            tarifaBase: 45_000m,
            pesoBaseKg: 5m,
            valorKgAdicional: 2_000m,
            topeValorDeclarado: 1_500_000m,
            limiteVolumetricoM3: 1.2m,
            tasaIvaPorcentaje: 19m,
            rangos:
            [
                new RangoValorDeclarado("RANGO_1", 0m, 100_000m, 1.0m, 1),
                new RangoValorDeclarado("RANGO_2", 100_000m, 500_000m, 1.5m, 2),
                new RangoValorDeclarado("RANGO_3", 500_000m, 750_000m, 2.5m, 3),
                new RangoValorDeclarado("RANGO_4", 750_000m, 1_000_000m, 3.0m, 4),
                new RangoValorDeclarado("RANGO_5", 1_000_000m, 1_500_000m, 4.0m, 5)
            ]);
    }

    private static Paquete CrearPaquete(decimal peso, decimal valorDeclarado)
    {
        return Paquete.Crear(0.4m, 0.3m, 0.2m, peso, valorDeclarado);
    }

    [Fact]
    public void Liquidar_4kg_80mil_RetornaValoresEsperados()
    {
        var resultado = LiquidadorEnvio.Liquidar(CrearPaquete(4m, 80_000m), CrearConfiguracion());

        Assert.Equal(45_000m, resultado.ValorBruto);
        Assert.Equal(1.0m, resultado.PorcentajeRecargo);
        Assert.Equal(450m, resultado.CargoValorDeclarado);
        Assert.Equal(45_450m, resultado.Subtotal);
        Assert.Equal(19m, resultado.TasaIvaPorcentaje);
        Assert.Equal(8_635.50m, resultado.Iva);
        Assert.Equal(54_085.50m, resultado.TotalPagar);
    }

    [Fact]
    public void Liquidar_8kg_600mil_RetornaValoresEsperados()
    {
        var resultado = LiquidadorEnvio.Liquidar(CrearPaquete(8m, 600_000m), CrearConfiguracion());

        Assert.Equal(51_000m, resultado.ValorBruto);
        Assert.Equal(2.5m, resultado.PorcentajeRecargo);
        Assert.Equal(1_275m, resultado.CargoValorDeclarado);
        Assert.Equal(52_275m, resultado.Subtotal);
        Assert.Equal(9_932.25m, resultado.Iva);
        Assert.Equal(62_207.25m, resultado.TotalPagar);
    }

    [Fact]
    public void Liquidar_15kg_1_2millones_RetornaValoresEsperados()
    {
        var resultado = LiquidadorEnvio.Liquidar(CrearPaquete(15m, 1_200_000m), CrearConfiguracion());

        Assert.Equal(65_000m, resultado.ValorBruto);
        Assert.Equal(4.0m, resultado.PorcentajeRecargo);
        Assert.Equal(2_600m, resultado.CargoValorDeclarado);
        Assert.Equal(67_600m, resultado.Subtotal);
        Assert.Equal(12_844m, resultado.Iva);
        Assert.Equal(80_444m, resultado.TotalPagar);
    }

    [Fact]
    public void Liquidar_PesoExactoDe5kg_NoCobraKilosAdicionales()
    {
        var resultado = LiquidadorEnvio.Liquidar(CrearPaquete(5m, 80_000m), CrearConfiguracion());

        Assert.Equal(45_000m, resultado.ValorBruto);
        Assert.Equal(450m, resultado.CargoValorDeclarado);
    }

    [Fact]
    public void Liquidar_PesoFraccionado_ProrrateaKiloAdicional()
    {
        var resultado = LiquidadorEnvio.Liquidar(CrearPaquete(5.5m, 80_000m), CrearConfiguracion());

        Assert.Equal(46_000m, resultado.ValorBruto);
        Assert.Equal(460m, resultado.CargoValorDeclarado);
        Assert.Equal(46_460m, resultado.Subtotal);
        Assert.Equal(8_827.40m, resultado.Iva);
        Assert.Equal(55_287.40m, resultado.TotalPagar);
    }

    [Theory]
    [InlineData("0.01", 1.0)]
    [InlineData("100000", 1.0)]
    [InlineData("100000.01", 1.5)]
    [InlineData("500000", 1.5)]
    [InlineData("500000.01", 2.5)]
    [InlineData("750000", 2.5)]
    [InlineData("750000.01", 3.0)]
    [InlineData("1000000", 3.0)]
    [InlineData("1000000.01", 4.0)]
    [InlineData("1500000", 4.0)]
    public void Liquidar_LimitesDeRangos_AplicanPorcentajeCorrecto(string valorDeclarado, double porcentajeEsperado)
    {
        var valor = decimal.Parse(valorDeclarado, System.Globalization.CultureInfo.InvariantCulture);

        var resultado = LiquidadorEnvio.Liquidar(CrearPaquete(5m, valor), CrearConfiguracion());

        Assert.Equal((decimal)porcentajeEsperado, resultado.PorcentajeRecargo);
    }

    [Fact]
    public void Liquidar_ValorDeclaradoSuperaTope_LanzaExcepcionDeBloqueo()
    {
        var paquete = CrearPaquete(5m, 1_500_000.01m);

        var excepcion = Assert.Throws<ValorDeclaradoExcedeTopeException>(
            () => LiquidadorEnvio.Liquidar(paquete, CrearConfiguracion()));

        Assert.IsAssignableFrom<ReglaNegocioException>(excepcion);
        Assert.Equal("VALOR_DECLARADO_EXCEDE_TOPE", excepcion.Codigo);
    }

    [Fact]
    public void Liquidar_VolumenSuperaLimite_LanzaExcepcionDeBloqueo()
    {
        var paquete = Paquete.Crear(1.21m, 1m, 1m, 5m, 80_000m);

        var excepcion = Assert.Throws<VolumenExcedeLimiteException>(
            () => LiquidadorEnvio.Liquidar(paquete, CrearConfiguracion()));

        Assert.IsAssignableFrom<ReglaNegocioException>(excepcion);
        Assert.Equal("VOLUMEN_EXCEDE_LIMITE", excepcion.Codigo);
    }

    [Fact]
    public void Liquidar_VolumenExactoDe1_2m3_EsPermitido()
    {
        var paquete = Paquete.Crear(1.2m, 1m, 1m, 5m, 80_000m);

        var resultado = LiquidadorEnvio.Liquidar(paquete, CrearConfiguracion());

        Assert.Equal(1.2m, paquete.Volumen);
        Assert.Equal(54_085.50m, resultado.TotalPagar);
    }

    [Fact]
    public void Liquidar_ValorSinRangoConfigurado_LanzaExcepcionDeRegla()
    {
        var configuracion = new ConfiguracionTarifaria(
            45_000m, 5m, 2_000m, 1_500_000m, 1.2m, 19m,
            [new RangoValorDeclarado("RANGO_1", 0m, 100_000m, 1.0m, 1)]);

        var excepcion = Assert.Throws<RangoValorDeclaradoNoConfiguradoException>(
            () => LiquidadorEnvio.Liquidar(CrearPaquete(5m, 200_000m), configuracion));

        Assert.Equal("RANGO_VALOR_DECLARADO_NO_CONFIGURADO", excepcion.Codigo);
    }

    [Fact]
    public void Liquidar_RedondeaMitadesHaciaArriba_AwayFromZero()
    {
        var configuracion = new ConfiguracionTarifaria(
            tarifaBase: 100m,
            pesoBaseKg: 5m,
            valorKgAdicional: 0m,
            topeValorDeclarado: 1_000_000m,
            limiteVolumetricoM3: 1.2m,
            tasaIvaPorcentaje: 10.005m,
            rangos: [new RangoValorDeclarado("RANGO_1", 0m, 1_000_000m, 0m, 1)]);

        var resultado = LiquidadorEnvio.Liquidar(CrearPaquete(1m, 1_010m), configuracion);

        Assert.Equal(100m, resultado.ValorBruto);
        Assert.Equal(0m, resultado.CargoValorDeclarado);
        Assert.Equal(100m, resultado.Subtotal);
        Assert.Equal(10.01m, resultado.Iva);
        Assert.Equal(110.01m, resultado.TotalPagar);
    }

    [Fact]
    public void ConfiguracionTarifaria_RangosSuperpuestos_LanzaExcepcionDeConfiguracion()
    {
        Assert.Throws<ConfiguracionTarifariaInvalidaException>(() => new ConfiguracionTarifaria(
            45_000m, 5m, 2_000m, 1_500_000m, 1.2m, 19m,
            [
                new RangoValorDeclarado("RANGO_1", 0m, 200_000m, 1.0m, 1),
                new RangoValorDeclarado("RANGO_2", 100_000m, 500_000m, 1.5m, 2)
            ]));
    }

    [Fact]
    public void ConfiguracionTarifaria_SinRangos_LanzaExcepcionDeConfiguracion()
    {
        Assert.Throws<ConfiguracionTarifariaInvalidaException>(() => new ConfiguracionTarifaria(
            45_000m, 5m, 2_000m, 1_500_000m, 1.2m, 19m, []));
    }
}
