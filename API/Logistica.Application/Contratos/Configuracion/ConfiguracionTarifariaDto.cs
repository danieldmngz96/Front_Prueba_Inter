namespace Logistica.Application.Contratos.Configuracion;

public sealed class ConfiguracionTarifariaDto
{
    public decimal TarifaBase { get; set; }
    public decimal PesoBaseKg { get; set; }
    public decimal ValorKgAdicional { get; set; }
    public decimal TopeValorDeclarado { get; set; }
    public decimal LimiteVolumetricoM3 { get; set; }
    public decimal TasaIvaPorcentaje { get; set; }
    public IReadOnlyList<RangoTarifarioDto> Rangos { get; set; } = [];
}

public sealed class RangoTarifarioDto
{
    public string Codigo { get; set; } = string.Empty;
    public int Orden { get; set; }
    public decimal LimiteInferior { get; set; }
    public decimal LimiteSuperior { get; set; }
    public decimal Porcentaje { get; set; }
}

public sealed class CiudadDto
{
    public int Id { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Departamento { get; set; } = string.Empty;
}
