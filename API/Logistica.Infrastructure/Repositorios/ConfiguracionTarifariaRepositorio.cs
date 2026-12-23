using Logistica.Application.Contratos.Configuracion;
using Logistica.Application.Puertos.Salida;
using Logistica.Domain.Comun;
using Logistica.Domain.Tarifas;
using Logistica.Infrastructure.Persistencia;
using Microsoft.EntityFrameworkCore;

namespace Logistica.Infrastructure.Repositorios;

public sealed class ConfiguracionTarifariaRepositorio : IConfiguracionTarifariaRepository
{
    private readonly LogisticaDbContext _db;

    public ConfiguracionTarifariaRepositorio(LogisticaDbContext db)
    {
        _db = db;
    }

    public async Task<ConfiguracionTarifaria> ObtenerAsync(CancellationToken cancellationToken)
    {
        var parametros = await _db.ParametrosNegocio
            .AsNoTracking()
            .ToDictionaryAsync(p => p.Codigo, p => p.Valor, StringComparer.OrdinalIgnoreCase, cancellationToken);

        var rangosEntidad = await _db.RangosValorDeclarado
            .AsNoTracking()
            .OrderBy(r => r.Orden)
            .ThenBy(r => r.LimiteInferior)
            .ToListAsync(cancellationToken);

        decimal ObtenerParametro(string codigo)
        {
            return parametros.TryGetValue(codigo, out var valor)
                ? valor
                : throw new ConfiguracionTarifariaInvalidaException($"No está configurado el parámetro de negocio '{codigo}' en la base de datos.");
        }

        var rangos = rangosEntidad
            .Select(r => new RangoValorDeclarado(r.Codigo, r.LimiteInferior, r.LimiteSuperior, r.Porcentaje, r.Orden))
            .ToList();

        return new ConfiguracionTarifaria(
            ObtenerParametro("TARIFA_BASE"),
            ObtenerParametro("PESO_BASE_KG"),
            ObtenerParametro("VALOR_KG_ADICIONAL"),
            ObtenerParametro("TOPE_VALOR_DECLARADO"),
            ObtenerParametro("LIMITE_VOLUMETRICO_M3"),
            ObtenerParametro("TASA_IVA_PORCENTAJE"),
            rangos);
    }
}
