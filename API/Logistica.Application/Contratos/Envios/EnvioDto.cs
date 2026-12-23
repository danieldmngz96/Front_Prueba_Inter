using Logistica.Domain.Documentos;

namespace Logistica.Application.Contratos.Envios;

public sealed class EnvioDto
{
    public long NumeroRemesa { get; set; }
    public DateTime FechaCreacionUtc { get; set; }
    public string UsuarioCreacion { get; set; } = string.Empty;
    public PersonaDetalleDto Remitente { get; set; } = new();
    public PersonaDetalleDto Destinatario { get; set; } = new();
    public PaqueteDetalleDto Paquete { get; set; } = new();
    public LiquidacionDto Liquidacion { get; set; } = new();
}

public sealed class PersonaDetalleDto
{
    public TipoDocumento TipoDocumento { get; set; }
    public string NumeroDocumento { get; set; } = string.Empty;
    public string PrimerNombre { get; set; } = string.Empty;
    public string? SegundoNombre { get; set; }
    public string PrimerApellido { get; set; } = string.Empty;
    public string? SegundoApellido { get; set; }
    public int CiudadId { get; set; }
    public string Ciudad { get; set; } = string.Empty;
    public string Departamento { get; set; } = string.Empty;
    public string Direccion { get; set; } = string.Empty;
    public string Telefono { get; set; } = string.Empty;
}

public sealed class PaqueteDetalleDto
{
    public decimal Largo { get; set; }
    public decimal Ancho { get; set; }
    public decimal Alto { get; set; }
    public decimal VolumenM3 { get; set; }
    public decimal PesoKg { get; set; }
    public decimal ValorDeclarado { get; set; }
}

public sealed class LiquidacionDto
{
    public decimal ValorBruto { get; set; }
    public decimal PorcentajeRecargo { get; set; }
    public decimal CargoValorDeclarado { get; set; }
    public decimal Subtotal { get; set; }
    public decimal TasaIvaPorcentaje { get; set; }
    public decimal Iva { get; set; }
    public decimal TotalPagar { get; set; }
}
