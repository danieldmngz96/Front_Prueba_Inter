using Logistica.Application.Puertos.Salida;
using Logistica.Infrastructure.Persistencia;
using Logistica.Infrastructure.Persistencia.Entidades;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Logistica.Infrastructure.Semilla;

public sealed class SembradorDatos
{
    public const string UsuarioSemilla = "operador";
    public const string ContrasenaSemilla = "Operador2026*";
    public const string NombreConsecutivoRemesa = "REMESA";
    public const long UltimoValorInicialRemesa = 1_000_000;

    private static readonly ParametroSemilla[] Parametros =
    [
        new("TARIFA_BASE", 45_000m, "Tarifa base para envíos hasta el peso base", "COP"),
        new("PESO_BASE_KG", 5m, "Peso base incluido en la tarifa base", "kg"),
        new("VALOR_KG_ADICIONAL", 2_000m, "Valor por kilogramo adicional sobre el peso base", "COP/kg"),
        new("TOPE_VALOR_DECLARADO", 1_500_000m, "Tope máximo permitido para el valor declarado", "COP"),
        new("LIMITE_VOLUMETRICO_M3", 1.2m, "Volumen máximo permitido del paquete", "m3"),
        new("TASA_IVA_PORCENTAJE", 19m, "Porcentaje de IVA aplicado sobre el subtotal liquidado", "%")
    ];

    private static readonly RangoSemilla[] Rangos =
    [
        new("RANGO_1", 1, 0m, 100_000m, 1.0m),
        new("RANGO_2", 2, 100_000m, 500_000m, 1.5m),
        new("RANGO_3", 3, 500_000m, 750_000m, 2.5m),
        new("RANGO_4", 4, 750_000m, 1_000_000m, 3.0m),
        new("RANGO_5", 5, 1_000_000m, 1_500_000m, 4.0m)
    ];

    private static readonly CiudadSemilla[] Ciudades =
    [
        new("91001", "Leticia", "Amazonas"),
        new("05001", "Medellín", "Antioquia"),
        new("81001", "Arauca", "Arauca"),
        new("08001", "Barranquilla", "Atlántico"),
        new("13001", "Cartagena de Indias", "Bolívar"),
        new("15001", "Tunja", "Boyacá"),
        new("17001", "Manizales", "Caldas"),
        new("18001", "Florencia", "Caquetá"),
        new("85001", "Yopal", "Casanare"),
        new("19001", "Popayán", "Cauca"),
        new("20001", "Valledupar", "Cesar"),
        new("27001", "Quibdó", "Chocó"),
        new("23001", "Montería", "Córdoba"),
        new("11001", "Bogotá D.C.", "Cundinamarca"),
        new("94001", "Inírida", "Guainía"),
        new("95001", "San José del Guaviare", "Guaviare"),
        new("41001", "Neiva", "Huila"),
        new("44001", "Riohacha", "La Guajira"),
        new("47001", "Santa Marta", "Magdalena"),
        new("50001", "Villavicencio", "Meta"),
        new("52001", "Pasto", "Nariño"),
        new("54001", "Cúcuta", "Norte de Santander"),
        new("86001", "Mocoa", "Putumayo"),
        new("63001", "Armenia", "Quindío"),
        new("66001", "Pereira", "Risaralda"),
        new("88001", "San Andrés", "San Andrés y Providencia"),
        new("68001", "Bucaramanga", "Santander"),
        new("70001", "Sincelejo", "Sucre"),
        new("73001", "Ibagué", "Tolima"),
        new("76001", "Cali", "Valle del Cauca"),
        new("97001", "Mitú", "Vaupés"),
        new("99001", "Puerto Carreño", "Vichada")
    ];

    private readonly LogisticaDbContext _db;
    private readonly IPasswordHasher _passwordHasher;
    private readonly ILogger<SembradorDatos> _logger;

    public SembradorDatos(LogisticaDbContext db, IPasswordHasher passwordHasher, ILogger<SembradorDatos> logger)
    {
        _db = db;
        _passwordHasher = passwordHasher;
        _logger = logger;
    }

    public async Task SembrarAsync(CancellationToken cancellationToken)
    {
        await SembrarParametrosAsync(cancellationToken);
        await SembrarRangosAsync(cancellationToken);
        await SembrarCiudadesAsync(cancellationToken);
        await SembrarUsuarioAsync(cancellationToken);
        await SembrarConsecutivoAsync(cancellationToken);
        await _db.SaveChangesAsync(cancellationToken);
        _logger.LogInformation("Verificación de datos semilla completada (inserción idempotente sin sobrescritura).");
    }

    private async Task SembrarParametrosAsync(CancellationToken cancellationToken)
    {
        var existentes = (await _db.ParametrosNegocio
            .AsNoTracking()
            .Select(p => p.Codigo)
            .ToListAsync(cancellationToken))
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        foreach (var parametro in Parametros)
        {
            if (existentes.Contains(parametro.Codigo))
            {
                continue;
            }

            _db.ParametrosNegocio.Add(new ParametroNegocioEntity
            {
                Codigo = parametro.Codigo,
                Valor = parametro.Valor,
                Descripcion = parametro.Descripcion,
                Unidad = parametro.Unidad
            });
        }
    }

    private async Task SembrarRangosAsync(CancellationToken cancellationToken)
    {
        var existentes = (await _db.RangosValorDeclarado
            .AsNoTracking()
            .Select(r => r.Codigo)
            .ToListAsync(cancellationToken))
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        foreach (var rango in Rangos)
        {
            if (existentes.Contains(rango.Codigo))
            {
                continue;
            }

            _db.RangosValorDeclarado.Add(new RangoValorDeclaradoEntity
            {
                Codigo = rango.Codigo,
                Orden = rango.Orden,
                LimiteInferior = rango.LimiteInferior,
                LimiteSuperior = rango.LimiteSuperior,
                Porcentaje = rango.Porcentaje
            });
        }
    }

    private async Task SembrarCiudadesAsync(CancellationToken cancellationToken)
    {
        var existentes = (await _db.Ciudades
            .AsNoTracking()
            .Select(c => c.CodigoDane)
            .ToListAsync(cancellationToken))
            .ToHashSet(StringComparer.Ordinal);

        foreach (var ciudad in Ciudades)
        {
            if (existentes.Contains(ciudad.CodigoDane))
            {
                continue;
            }

            _db.Ciudades.Add(new CiudadEntity
            {
                CodigoDane = ciudad.CodigoDane,
                Nombre = ciudad.Nombre,
                Departamento = ciudad.Departamento
            });
        }
    }

    private async Task SembrarUsuarioAsync(CancellationToken cancellationToken)
    {
        var existeUsuario = await _db.Usuarios
            .AsNoTracking()
            .AnyAsync(u => u.Id == 1 || u.NombreUsuario == UsuarioSemilla, cancellationToken);

        if (existeUsuario)
        {
            return;
        }

        _db.Usuarios.Add(new UsuarioEntity
        {
            NombreUsuario = UsuarioSemilla,
            NombreCompleto = "Operador Logístico",
            Rol = "Operador",
            HashContrasena = _passwordHasher.Hashear(ContrasenaSemilla),
            Activo = true,
            FechaCreacionUtc = DateTime.UtcNow
        });
    }

    private async Task SembrarConsecutivoAsync(CancellationToken cancellationToken)
    {
        var existeConsecutivo = await _db.Consecutivos
            .AsNoTracking()
            .AnyAsync(c => c.Nombre == NombreConsecutivoRemesa, cancellationToken);

        if (existeConsecutivo)
        {
            return;
        }

        _db.Consecutivos.Add(new ConsecutivoEntity
        {
            Nombre = NombreConsecutivoRemesa,
            UltimoValor = UltimoValorInicialRemesa
        });
    }

    private sealed record ParametroSemilla(string Codigo, decimal Valor, string Descripcion, string Unidad);

    private sealed record RangoSemilla(string Codigo, int Orden, decimal LimiteInferior, decimal LimiteSuperior, decimal Porcentaje);

    private sealed record CiudadSemilla(string CodigoDane, string Nombre, string Departamento);
}
