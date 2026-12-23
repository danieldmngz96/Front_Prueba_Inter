using Logistica.Application.Contratos.Configuracion;
using Logistica.Application.Puertos.Entrada;
using Logistica.Application.Puertos.Salida;

namespace Logistica.Application.CasosDeUso;

public sealed class ConfiguracionTarifariaService : IConfiguracionUseCase
{
    private readonly IConfiguracionTarifariaRepository _configuracionTarifaria;
    private readonly ICiudadRepository _ciudades;

    public ConfiguracionTarifariaService(
        IConfiguracionTarifariaRepository configuracionTarifaria,
        ICiudadRepository ciudades)
    {
        _configuracionTarifaria = configuracionTarifaria;
        _ciudades = ciudades;
    }

    public async Task<ConfiguracionTarifariaDto> ObtenerTarifasAsync(CancellationToken cancellationToken)
    {
        var configuracion = await _configuracionTarifaria.ObtenerAsync(cancellationToken);
        return new ConfiguracionTarifariaDto
        {
            TarifaBase = configuracion.TarifaBase,
            PesoBaseKg = configuracion.PesoBaseKg,
            ValorKgAdicional = configuracion.ValorKgAdicional,
            TopeValorDeclarado = configuracion.TopeValorDeclarado,
            LimiteVolumetricoM3 = configuracion.LimiteVolumetricoM3,
            TasaIvaPorcentaje = configuracion.TasaIvaPorcentaje,
            Rangos = configuracion.Rangos
                .OrderBy(r => r.Orden)
                .ThenBy(r => r.LimiteInferior)
                .Select(r => new RangoTarifarioDto
                {
                    Codigo = r.Codigo,
                    Orden = r.Orden,
                    LimiteInferior = r.LimiteInferior,
                    LimiteSuperior = r.LimiteSuperior,
                    Porcentaje = r.Porcentaje
                })
                .ToList()
        };
    }

    public async Task<IReadOnlyList<CiudadDto>> ListarCiudadesAsync(CancellationToken cancellationToken)
    {
        return await _ciudades.ListarAsync(cancellationToken);
    }
}
