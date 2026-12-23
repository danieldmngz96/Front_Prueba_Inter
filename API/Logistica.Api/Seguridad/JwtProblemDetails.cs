using Microsoft.AspNetCore.Mvc;

namespace Logistica.Api.Seguridad;

public static class JwtProblemDetails
{
    public static async Task EscribirAsync(
        HttpContext httpContext,
        int status,
        string codigo,
        string titulo,
        string detalle)
    {
        if (httpContext.Response.HasStarted)
        {
            return;
        }

        var problemDetails = new ProblemDetails
        {
            Status = status,
            Type = $"https://httpstatuses.com/{status}",
            Title = titulo,
            Detail = detalle,
            Instance = httpContext.Request.Path
        };
        problemDetails.Extensions["codigo"] = codigo;
        problemDetails.Extensions["traceId"] = httpContext.TraceIdentifier;

        httpContext.Response.StatusCode = status;
        httpContext.Response.ContentType = "application/problem+json; charset=utf-8";
        await httpContext.Response.WriteAsJsonAsync(
            problemDetails,
            options: null,
            contentType: "application/problem+json; charset=utf-8");
    }
}
