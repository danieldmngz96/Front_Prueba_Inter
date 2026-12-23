using Logistica.Application.Excepciones;
using Logistica.Domain.Comun;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace Logistica.Api.ManejoErrores;

public sealed class GlobalExceptionHandler : IExceptionHandler
{
    private readonly ILogger<GlobalExceptionHandler> _logger;

    public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
    {
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        var error = Mapear(exception);
        var traceId = httpContext.TraceIdentifier;

        if (error.Status >= StatusCodes.Status500InternalServerError)
        {
            _logger.LogError(exception, "Error no controlado. TraceId: {TraceId}", traceId);
        }
        else
        {
            _logger.LogWarning(exception, "Error controlado ({Codigo}). TraceId: {TraceId}", error.Codigo, traceId);
        }

        if (httpContext.Response.HasStarted)
        {
            return false;
        }

        var problemDetails = new ProblemDetails
        {
            Status = error.Status,
            Type = $"https://httpstatuses.com/{error.Status}",
            Title = error.Titulo,
            Detail = error.Detalle,
            Instance = httpContext.Request.Path
        };
        problemDetails.Extensions["codigo"] = error.Codigo;
        problemDetails.Extensions["traceId"] = traceId;

        httpContext.Response.StatusCode = error.Status;
        httpContext.Response.ContentType = "application/problem+json; charset=utf-8";
        await httpContext.Response.WriteAsJsonAsync(
            problemDetails,
            options: null,
            contentType: "application/problem+json; charset=utf-8",
            cancellationToken: cancellationToken);
        return true;
    }

    private static ErrorMapeado Mapear(Exception exception)
    {
        return exception switch
        {
            ReglaNegocioException regla => new(
                StatusCodes.Status422UnprocessableEntity,
                regla.Codigo,
                "Regla de negocio incumplida",
                regla.Message),
            DatosInvalidosException datos => new(
                StatusCodes.Status400BadRequest,
                datos.Codigo,
                "Datos inválidos",
                datos.Message),
            ValidacionAplicacionException validacion => new(
                StatusCodes.Status400BadRequest,
                validacion.Codigo,
                "Datos inválidos",
                validacion.Message),
            CredencialesInvalidasException credenciales => new(
                StatusCodes.Status401Unauthorized,
                credenciales.Codigo,
                "No autorizado",
                credenciales.Message),
            AccesoDenegadoException acceso => new(
                StatusCodes.Status403Forbidden,
                acceso.Codigo,
                "Acceso denegado",
                acceso.Message),
            NoEncontradoException noEncontrado => new(
                StatusCodes.Status404NotFound,
                noEncontrado.Codigo,
                "Recurso no encontrado",
                noEncontrado.Message),
            ConfiguracionTarifariaInvalidaException configuracion => new(
                StatusCodes.Status500InternalServerError,
                "CONFIGURACION_TARIFARIA_INVALIDA",
                "Configuración de negocio inválida",
                configuracion.Message),
            BadHttpRequestException => new(
                StatusCodes.Status400BadRequest,
                "SOLICITUD_INVALIDA",
                "Solicitud inválida",
                "El cuerpo o los parámetros de la solicitud no tienen un formato válido."),
            _ => new(
                StatusCodes.Status500InternalServerError,
                "ERROR_INTERNO",
                "Error interno del servidor",
                "Ocurrió un error inesperado. Consulte el identificador de traza.")
        };
    }

    private sealed record ErrorMapeado(int Status, string Codigo, string Titulo, string Detalle);
}
