using Logistica.Application.Contratos.Validaciones;

namespace Logistica.Application.Contratos.Envios;

public sealed class PaqueteSolicitudDto
{
    [MayorQueCero(ErrorMessage = "El largo debe ser un número decimal mayor a cero.")]
    public decimal? Largo { get; set; }

    [MayorQueCero(ErrorMessage = "El ancho debe ser un número decimal mayor a cero.")]
    public decimal? Ancho { get; set; }

    [MayorQueCero(ErrorMessage = "El alto debe ser un número decimal mayor a cero.")]
    public decimal? Alto { get; set; }

    [MayorQueCero(ErrorMessage = "El peso debe ser un número decimal mayor a cero.")]
    public decimal? Peso { get; set; }

    [MayorQueCero(ErrorMessage = "El valor declarado debe ser un número entero mayor a cero.")]
    public long? ValorDeclarado { get; set; }
}
