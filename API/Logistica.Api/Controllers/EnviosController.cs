using Logistica.Application.Contratos.Envios;
using Logistica.Application.Puertos.Entrada;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Logistica.Api.Controllers;

[ApiController]
[Authorize(Roles = "Operador")]
[Route("api/envios")]
public sealed class EnviosController : ControllerBase
{
    private readonly IEnviosUseCase _envios;

    public EnviosController(IEnviosUseCase envios)
    {
        _envios = envios;
    }

    /// <summary>
    /// Registra un envío, liquida su tarifa con los parámetros vigentes en base de datos y asigna el consecutivo de remesa.
    /// </summary>
    /// <remarks>
    /// El servidor recalcula todos los valores (cero confianza en el cliente). El número de remesa lo asigna la base de datos desde 1000001.
    ///
    /// Ejemplo de error 422 por regla de negocio (ProblemDetails):
    ///
    ///     {
    ///       "type": "https://httpstatuses.com/422",
    ///       "title": "Regla de negocio incumplida",
    ///       "status": 422,
    ///       "detail": "El valor declarado (1500001 COP) supera el tope máximo permitido (1500000 COP). La venta queda bloqueada.",
    ///       "instance": "/api/envios",
    ///       "codigo": "VALOR_DECLARADO_EXCEDE_TOPE",
    ///       "traceId": "0HN..."
    ///     }
    ///
    /// Ejemplo de error 400 por validación de entrada (ValidationProblemDetails):
    ///
    ///     {
    ///       "type": "https://httpstatuses.com/400",
    ///       "title": "Datos de entrada inválidos",
    ///       "status": 400,
    ///       "detail": "Uno o más campos no cumplen las reglas de validación.",
    ///       "errors": { "Remitente.Telefono": ["El teléfono debe contener solo números..."] },
    ///       "codigo": "DATOS_INVALIDOS"
    ///     }
    /// </remarks>
    [HttpPost]
    [ProducesResponseType(typeof(EnvioDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status422UnprocessableEntity)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<EnvioDto>> Registrar(
        [FromBody] RegistrarEnvioSolicitudDto solicitud,
        CancellationToken cancellationToken)
    {
        var usuarioActual = User.Identity?.Name ?? User.FindFirst("unique_name")?.Value ?? "desconocido";
        var envio = await _envios.RegistrarAsync(solicitud, usuarioActual, cancellationToken);
        return CreatedAtAction(nameof(ObtenerPorRemesa), new { numeroRemesa = envio.NumeroRemesa }, envio);
    }

    /// <summary>
    /// Lista todas las ventas registradas para el reporte tabular.
    /// </summary>
    /// <remarks>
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
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<EnvioDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<IReadOnlyList<EnvioDto>>> Listar(
        CancellationToken cancellationToken)
    {
        var envios = await _envios.ListarAsync(cancellationToken);
        return Ok(envios);
    }

    /// <summary>
    /// Consulta una venta por número de remesa para reimprimir la guía o la factura.
    /// </summary>
    /// <remarks>
    /// Ejemplo de error 404 (ProblemDetails):
    ///
    ///     {
    ///       "type": "https://httpstatuses.com/404",
    ///       "title": "Recurso no encontrado",
    ///       "status": 404,
    ///       "detail": "No existe una remesa con número 1999999.",
    ///       "instance": "/api/envios/1999999",
    ///       "codigo": "REMESA_NO_ENCONTRADA",
    ///       "traceId": "0HN..."
    ///     }
    /// </remarks>
    [HttpGet("{numeroRemesa:long}")]
    [ProducesResponseType(typeof(EnvioDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<EnvioDto>> ObtenerPorRemesa(
        long numeroRemesa,
        CancellationToken cancellationToken)
    {
        var envio = await _envios.ObtenerPorRemesaAsync(numeroRemesa, cancellationToken);
        return Ok(envio);
    }
}
