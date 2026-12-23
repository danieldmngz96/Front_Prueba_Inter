using Logistica.Domain.Comun;
using Logistica.Domain.Documentos;
using Logistica.Domain.Envios;
using Logistica.Domain.Paquetes;
using Logistica.Domain.Personas;
using Logistica.Domain.Tarifas;

namespace Logistica.Domain.Tests;

public class ReglasDominioTests
{
    [Theory]
    [InlineData("María")]
    [InlineData("Fernanda")]
    [InlineData("José")]
    [InlineData("Peña")]
    [InlineData("Ángel")]
    public void PatronesDominio_EsSoloLetras_AceptaNombresValidosConTildesYEne(string valor)
    {
        Assert.True(PatronesDominio.EsSoloLetras(valor));
    }

    [Theory]
    [InlineData("")]
    [InlineData("A")]
    [InlineData("Ana2")]
    [InlineData("Ana-María")]
    public void PatronesDominio_EsSoloLetras_RechazaValoresInvalidos(string valor)
    {
        Assert.False(PatronesDominio.EsSoloLetras(valor));
    }

    [Theory]
    [InlineData("3001234567", true)]
    [InlineData("1234567", true)]
    [InlineData("12345678901", false)]
    [InlineData("300 123 4567", false)]
    [InlineData("300123456a", false)]
    public void PatronesDominio_Telefono_ValidaSoloDigitos(string valor, bool esperado)
    {
        Assert.Equal(esperado, PatronesDominio.EsTelefonoValido(valor));
    }

    [Theory]
    [InlineData("Carrera 15 # 93 - 40", true)]
    [InlineData("Calle 10 # 43A - 20, Torre 2", false)]
    [InlineData("Calle 10 # 43A - 20", true)]
    [InlineData("  123  ", true)]
    [InlineData("-----", false)]
    [InlineData("abc", false)]
    public void PatronesDominio_Direccion_AplicaLongitudYContenido(string valor, bool esperado)
    {
        Assert.Equal(esperado, PatronesDominio.EsDireccionValida(valor));
    }

    [Theory]
    [InlineData(TipoDocumento.CC, "1020304050", true)]
    [InlineData(TipoDocumento.NIT, "900123456", true)]
    [InlineData(TipoDocumento.CC, "10203A4050", false)]
    [InlineData(TipoDocumento.NIT, "9001", false)]
    [InlineData(TipoDocumento.CE, "A12345678", true)]
    [InlineData(TipoDocumento.Pasaporte, "AB-12345", false)]
    [InlineData(TipoDocumento.CE, "1234", false)]
    public void DocumentoIdentidad_ValidaFormatoSegunTipo(TipoDocumento tipo, string numero, bool esperado)
    {
        Assert.Equal(esperado, DocumentoIdentidad.EsNumeroValido(tipo, numero));
    }

    [Fact]
    public void DocumentoIdentidad_Crear_NormalizaEspacios()
    {
        var documento = DocumentoIdentidad.Crear(TipoDocumento.CC, "  1020304050  ");

        Assert.Equal("1020304050", documento.Numero);
        Assert.True(DocumentoIdentidad.EsNumerico(TipoDocumento.CC));
        Assert.True(DocumentoIdentidad.EsNumerico(TipoDocumento.NIT));
        Assert.False(DocumentoIdentidad.EsNumerico(TipoDocumento.Pasaporte));
    }

    [Fact]
    public void DocumentoIdentidad_Crear_TipoInvalido_LanzaDatosInvalidos()
    {
        var excepcion = Assert.Throws<DatosInvalidosException>(
            () => DocumentoIdentidad.Crear((TipoDocumento)99, "1020304050"));

        Assert.Equal("TIPO_DOCUMENTO_INVALIDO", excepcion.Codigo);
    }

    [Fact]
    public void DatosPersona_Crear_DatosValidos_CompletaCamposOpcionales()
    {
        var persona = DatosPersona.Crear(
            DocumentoIdentidad.Crear(TipoDocumento.CC, "1020304050"),
            " María ",
            null,
            " Rodríguez ",
            " Gómez ",
            14,
            "Carrera 15 # 93 - 40",
            "3001234567");

        Assert.Equal("María", persona.PrimerNombre);
        Assert.Null(persona.SegundoNombre);
        Assert.Equal("Rodríguez", persona.PrimerApellido);
        Assert.Equal("Gómez", persona.SegundoApellido);
        Assert.Equal("3001234567", persona.Telefono);
    }

    [Fact]
    public void DatosPersona_Crear_TelefonoConLetras_LanzaDatosInvalidos()
    {
        var excepcion = Assert.Throws<DatosInvalidosException>(() => DatosPersona.Crear(
            DocumentoIdentidad.Crear(TipoDocumento.CC, "1020304050"),
            "María", null, "Rodríguez", null, 14,
            "Carrera 15 # 93 - 40", "300ABC4567"));

        Assert.Equal("TELEFONO_INVALIDO", excepcion.Codigo);
    }

    [Fact]
    public void DatosPersona_Crear_PrimerNombreConNumeros_LanzaDatosInvalidos()
    {
        var excepcion = Assert.Throws<DatosInvalidosException>(() => DatosPersona.Crear(
            DocumentoIdentidad.Crear(TipoDocumento.CC, "1020304050"),
            "Mar1a", null, "Rodríguez", null, 14,
            "Carrera 15 # 93 - 40", "3001234567"));

        Assert.Equal("PRIMER_NOMBRE_INVALIDO", excepcion.Codigo);
    }

    [Fact]
    public void DatosPersona_Crear_DireccionInvalida_LanzaDatosInvalidos()
    {
        var excepcion = Assert.Throws<DatosInvalidosException>(() => DatosPersona.Crear(
            DocumentoIdentidad.Crear(TipoDocumento.CC, "1020304050"),
            "María", null, "Rodríguez", null, 14,
            "----", "3001234567"));

        Assert.Equal("DIRECCION_INVALIDA", excepcion.Codigo);
    }

    [Fact]
    public void Paquete_Crear_CalculaVolumenRedondeadoASeisDecimales()
    {
        var paquete = Paquete.Crear(0.333333m, 0.333333m, 0.333333m, 2m, 80_000m);

        Assert.Equal(0.037037m, paquete.Volumen);
    }

    [Theory]
    [InlineData(0, 1, 1, 1, 1)]
    [InlineData(1, 0, 1, 1, 1)]
    [InlineData(1, 1, 0, 1, 1)]
    [InlineData(1, 1, 1, 0, 1)]
    [InlineData(1, 1, 1, 1, 0)]
    public void Paquete_Crear_ValoresNoPositivos_LanzaDatosInvalidos(
        double largo, double ancho, double alto, double peso, double valor)
    {
        Assert.Throws<DatosInvalidosException>(() => Paquete.Crear(
            (decimal)largo, (decimal)ancho, (decimal)alto, (decimal)peso, (decimal)valor));
    }

    [Fact]
    public void Envio_Crear_NumeroRemesaNoPositivo_LanzaDatosInvalidos()
    {
        var persona = DatosPersona.Crear(
            DocumentoIdentidad.Crear(TipoDocumento.CC, "1020304050"),
            "María", null, "Rodríguez", null, 14,
            "Carrera 15 # 93 - 40", "3001234567");
        var paquete = Paquete.Crear(0.4m, 0.3m, 0.2m, 4m, 80_000m);
        var liquidacion = new ResultadoLiquidacion(45_000m, 1m, 450m, 45_450m, 19m, 8_635.50m, 54_085.50m);

        var excepcion = Assert.Throws<DatosInvalidosException>(() => Envio.Crear(
            0, DateTime.UtcNow, "operador", persona, persona, paquete, liquidacion));

        Assert.Equal("REMESA_INVALIDA", excepcion.Codigo);
    }

    [Fact]
    public void Envio_Crear_DatosValidos_ConservaSnapshot()
    {
        var remitente = DatosPersona.Crear(
            DocumentoIdentidad.Crear(TipoDocumento.CC, "1020304050"),
            "María", null, "Rodríguez", null, 14,
            "Carrera 15 # 93 - 40", "3001234567");
        var destinatario = DatosPersona.Crear(
            DocumentoIdentidad.Crear(TipoDocumento.CE, "A1234567"),
            "Carlos", null, "Pérez", null, 2,
            "Calle 10 # 43A - 20", "3109876543");
        var paquete = Paquete.Crear(0.4m, 0.3m, 0.2m, 4m, 80_000m);
        var liquidacion = new ResultadoLiquidacion(45_000m, 1m, 450m, 45_450m, 19m, 8_635.50m, 54_085.50m);
        var fecha = new DateTime(2026, 12, 23, 12, 0, 0, DateTimeKind.Utc);

        var envio = Envio.Crear(1_000_001, fecha, "operador", remitente, destinatario, paquete, liquidacion);

        Assert.Equal(1_000_001, envio.NumeroRemesa);
        Assert.Equal(fecha, envio.FechaCreacionUtc);
        Assert.Equal("operador", envio.UsuarioCreacion);
        Assert.Equal(54_085.50m, envio.Liquidacion.TotalPagar);
        Assert.Same(remitente, envio.Remitente);
        Assert.Same(destinatario, envio.Destinatario);
    }
}
