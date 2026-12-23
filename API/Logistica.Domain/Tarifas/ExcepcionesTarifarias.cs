using Logistica.Domain.Comun;

namespace Logistica.Domain.Tarifas;

public sealed class ValorDeclaradoExcedeTopeException : ReglaNegocioException
{
    public ValorDeclaradoExcedeTopeException(decimal valorDeclarado, decimal tope)
        : base(
            "VALOR_DECLARADO_EXCEDE_TOPE",
            $"El valor declarado ({valorDeclarado:0.##} COP) supera el tope máximo permitido ({tope:0.##} COP). La venta queda bloqueada.")
    {
    }
}

public sealed class VolumenExcedeLimiteException : ReglaNegocioException
{
    public VolumenExcedeLimiteException(decimal volumen, decimal limite)
        : base(
            "VOLUMEN_EXCEDE_LIMITE",
            $"El volumen del paquete ({volumen:0.######} m³) supera el límite permitido ({limite:0.######} m³). La venta queda bloqueada.")
    {
    }
}

public sealed class RangoValorDeclaradoNoConfiguradoException : ReglaNegocioException
{
    public RangoValorDeclaradoNoConfiguradoException(decimal valorDeclarado)
        : base(
            "RANGO_VALOR_DECLARADO_NO_CONFIGURADO",
            $"No existe un rango de cargo configurado para el valor declarado de {valorDeclarado:0.##} COP.")
    {
    }
}
