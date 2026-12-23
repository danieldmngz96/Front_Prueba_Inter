using Logistica.Application.Contratos.Configuracion;
using Logistica.Application.Puertos.Entrada;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Logistica.Api.Controllers;

[ApiController]
[Authorize(Roles = "Operador")]
[Route("api/configuracion")]
public sealed class ConfiguracionController : ControllerBase
{
    private readonly IConfiguracionUseCase _configuracion;

    public ConfiguracionController(IConfiguracionUseCase configuracion)
    {
        _configuracion = configuracion;
    }

    /// <summary>
    /// Obtiene todos los parámetros tarifarios y rangos de valor declarado desde la base de datos.
    /// </summary>
    /// <remarks>
    /// El frontend consume estos valores para el cálculo reactivo, sin tener tarifas quemadas.
    /// Cualquier cambio hecho directamente en la base de datos se refleja en la siguiente consulta.
    ///
    /// Ejemplo de error 401 (ProblemDetails):
    ///
    ///     {
    ///       "type": "https://httpstatuses.com/401",
    ///       "title": "No autorizado",
    ///       "status": 401,
    ///       "detail": "El token JWT es ausente, inválido o ha expirado.",
    ///       "codigo": "NO_AUTORIZADO",
    ///       "traceId": "0HN..."
    ///     }
    /// </remarks>
    [HttpGet("tarifas")]
    [ProducesResponseType(typeof(ConfiguracionTarifariaDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<ConfiguracionTarifariaDto>> ObtenerTarifas(
        CancellationToken cancellationToken)
    {
        var tarifas = await _configuracion.ObtenerTarifasAsync(cancellationToken);
        return Ok(tarifas);
    }
}
