using Logistica.Domain.Documentos;

namespace Logistica.Infrastructure.Persistencia.Entidades;

public sealed class ParametroNegocioEntity
{
    public string Codigo { get; set; } = string.Empty;
    public decimal Valor { get; set; }
    public string Descripcion { get; set; } = string.Empty;
    public string Unidad { get; set; } = string.Empty;
}

public sealed class RangoValorDeclaradoEntity
{
    public int Id { get; set; }
    public string Codigo { get; set; } = string.Empty;
    public decimal LimiteInferior { get; set; }
    public decimal LimiteSuperior { get; set; }
    public decimal Porcentaje { get; set; }
    public int Orden { get; set; }
}

public sealed class CiudadEntity
{
    public int Id { get; set; }
    public string CodigoDane { get; set; } = string.Empty;
    public string Nombre { get; set; } = string.Empty;
    public string Departamento { get; set; } = string.Empty;
}

public sealed class UsuarioEntity
{
    public int Id { get; set; }
    public string NombreUsuario { get; set; } = string.Empty;
    public string NombreCompleto { get; set; } = string.Empty;
    public string Rol { get; set; } = string.Empty;
    public string HashContrasena { get; set; } = string.Empty;
    public bool Activo { get; set; }
    public DateTime FechaCreacionUtc { get; set; }
}

public sealed class ConsecutivoEntity
{
    public string Nombre { get; set; } = string.Empty;
    public long UltimoValor { get; set; }
}

public sealed class EnvioEntity
{
    public long Id { get; set; }
    public long NumeroRemesa { get; set; }
    public DateTime FechaCreacionUtc { get; set; }
    public string UsuarioCreacion { get; set; } = string.Empty;

    public TipoDocumento RemitenteTipoDocumento { get; set; }
    public string RemitenteNumeroDocumento { get; set; } = string.Empty;
    public string RemitentePrimerNombre { get; set; } = string.Empty;
    public string? RemitenteSegundoNombre { get; set; }
    public string RemitentePrimerApellido { get; set; } = string.Empty;
    public string? RemitenteSegundoApellido { get; set; }
    public int RemitenteCiudadId { get; set; }
    public string RemitenteDireccion { get; set; } = string.Empty;
    public string RemitenteTelefono { get; set; } = string.Empty;

    public TipoDocumento DestinatarioTipoDocumento { get; set; }
    public string DestinatarioNumeroDocumento { get; set; } = string.Empty;
    public string DestinatarioPrimerNombre { get; set; } = string.Empty;
    public string? DestinatarioSegundoNombre { get; set; }
    public string DestinatarioPrimerApellido { get; set; } = string.Empty;
    public string? DestinatarioSegundoApellido { get; set; }
    public int DestinatarioCiudadId { get; set; }
    public string DestinatarioDireccion { get; set; } = string.Empty;
    public string DestinatarioTelefono { get; set; } = string.Empty;

    public decimal Largo { get; set; }
    public decimal Ancho { get; set; }
    public decimal Alto { get; set; }
    public decimal VolumenM3 { get; set; }
    public decimal PesoKg { get; set; }
    public decimal ValorDeclarado { get; set; }

    public decimal ValorBruto { get; set; }
    public decimal PorcentajeRecargo { get; set; }
    public decimal CargoValorDeclarado { get; set; }
    public decimal Subtotal { get; set; }
    public decimal TasaIvaPorcentaje { get; set; }
    public decimal Iva { get; set; }
    public decimal TotalPagar { get; set; }
}
