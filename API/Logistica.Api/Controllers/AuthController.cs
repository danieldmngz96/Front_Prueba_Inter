using Logistica.Application.Contratos.Autenticacion;
using Logistica.Application.Puertos.Entrada;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Logistica.Api.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    private readonly IAutenticacionUseCase _autenticacion;

    public AuthController(IAutenticacionUseCase autenticacion)
    {
        _autenticacion = autenticacion;
    }

    /// <summary>
    /// Inicia sesión con el usuario de prueba y emite un token JWT firmado.
    /// </summary>
    /// <remarks>
    /// Usuario semilla: `operador` / `Operador2026*`.
    ///
    /// Ejemplo de error 401 (ProblemDetails):
    ///
    ///     {
    ///       "type": "https://httpstatuses.com/401",
    ///       "title": "No autorizado",
    ///       "status": 401,
    ///       "detail": "Usuario o contraseña incorrectos.",
    ///       "instance": "/api/auth/login",
    ///       "codigo": "CREDENCIALES_INVALIDAS",
    ///       "traceId": "0HN..."
    ///     }
    /// </remarks>
    [HttpPost("login")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(LoginRespuestaDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status500InternalServerError)]
    public async Task<ActionResult<LoginRespuestaDto>> Login(
        [FromBody] LoginSolicitudDto solicitud,
        CancellationToken cancellationToken)
    {
        var respuesta = await _autenticacion.LoginAsync(solicitud, cancellationToken);
        return Ok(respuesta);
    }
}
