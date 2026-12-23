using Logistica.Application.Contratos.Configuracion;
using Logistica.Application.Puertos.Entrada;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Logistica.Api.Controllers;

[ApiController]
[Authorize(Roles = "Operador")]
[Route("api/ciudades")]
public sealed class CiudadesController : ControllerBase
{
    private readonly IConfiguracionUseCase _configuracion;

    public CiudadesController(IConfiguracionUseCase configuracion)
    {
        _configuracion = configuracion;
    }

    /// <summary>
    /// Lista el catálogo de ciudades capitales de Colombia cargado desde la base de datos.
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
    [ProducesResponseType(typeof(IReadOnlyList<CiudadDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<IReadOnlyList<CiudadDto>>> Listar(
        CancellationToken cancellationToken)
    {
        var ciudades = await _configuracion.ListarCiudadesAsync(cancellationToken);
        return Ok(ciudades);
    }
}
