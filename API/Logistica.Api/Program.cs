using System.Text;
using System.Text.Json.Serialization;
using Logistica.Api.ManejoErrores;
using Logistica.Api.Seguridad;
using Logistica.Api.Swagger;
using Logistica.Application;
using Logistica.Infrastructure;
using Logistica.Infrastructure.Seguridad;
using Logistica.Infrastructure.Semilla;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration, builder.Environment.ContentRootPath);

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    })
    .ConfigureApiBehaviorOptions(options =>
    {
        options.InvalidModelStateResponseFactory = context =>
        {
            var problemDetails = new ValidationProblemDetails(context.ModelState)
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Datos de entrada inválidos",
                Type = "https://httpstatuses.com/400",
                Detail = "Uno o más campos no cumplen las reglas de validación.",
                Instance = context.HttpContext.Request.Path
            };
            problemDetails.Extensions["codigo"] = "DATOS_INVALIDOS";
            problemDetails.Extensions["traceId"] = context.HttpContext.TraceIdentifier;

            var result = new BadRequestObjectResult(problemDetails);
            result.ContentTypes.Add("application/problem+json");
            return result;
        };
    });

builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

var jwtOptions = JwtOptions.Desde(builder.Configuration);
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwtOptions.Issuer,
            ValidateAudience = true,
            ValidAudience = jwtOptions.Audience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.SecretKey)),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero,
            NameClaimType = "unique_name",
            RoleClaimType = "role"
        };
        options.Events = new JwtBearerEvents
        {
            OnChallenge = async context =>
            {
                context.HandleResponse();
                var detalle = context.AuthenticateFailure is SecurityTokenExpiredException
                    ? "El token JWT ha expirado. Inicie sesión nuevamente."
                    : "Token JWT ausente, inválido o expirado. Inicie sesión nuevamente.";
                await JwtProblemDetails.EscribirAsync(
                    context.HttpContext,
                    StatusCodes.Status401Unauthorized,
                    "NO_AUTORIZADO",
                    "No autorizado",
                    detalle);
            },
            OnForbidden = async context =>
            {
                await JwtProblemDetails.EscribirAsync(
                    context.HttpContext,
                    StatusCodes.Status403Forbidden,
                    "ACCESO_DENEGADO",
                    "Acceso denegado",
                    "No tiene permisos para acceder a este recurso.");
            }
        };
    });
builder.Services.AddAuthorization();

var origenesPermitidos = builder.Configuration.GetSection("Cors:OrigenesPermitidos").Get<string[]>()
    ?? ["http://localhost:4200"];
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy => policy
        .WithOrigins(origenesPermitidos)
        .AllowAnyHeader()
        .AllowAnyMethod());
});

builder.Services.AddSwaggerDocumentacion();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var inicializador = scope.ServiceProvider.GetRequiredService<InicializadorBaseDatos>();
    await inicializador.InicializarAsync();
}

app.UseExceptionHandler();

app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "Logística API v1");
    options.DocumentTitle = "Logística API - Prueba Técnica";
});

app.UseCors("Frontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
