using Logistica.Application.Contratos.Envios;
using Logistica.Application.Excepciones;
using Logistica.Application.Puertos.Entrada;
using Logistica.Application.Puertos.Salida;
using Logistica.Domain.Documentos;
using Logistica.Domain.Envios;
using Logistica.Domain.Paquetes;
using Logistica.Domain.Personas;
using Logistica.Domain.Tarifas;

namespace Logistica.Application.CasosDeUso;

public sealed class EnviosService : IEnviosUseCase
{
    private readonly IEnvioRepository _envios;
    private readonly IConfiguracionTarifariaRepository _configuracionTarifaria;
    private readonly ICiudadRepository _ciudades;
    private readonly IConsecutivoRemesaRepository _consecutivoRemesa;
    private readonly IUnidadDeTrabajo _unidadDeTrabajo;

    public EnviosService(
        IEnvioRepository envios,
        IConfiguracionTarifariaRepository configuracionTarifaria,
        ICiudadRepository ciudades,
        IConsecutivoRemesaRepository consecutivoRemesa,
        IUnidadDeTrabajo unidadDeTrabajo)
    {
        _envios = envios;
        _configuracionTarifaria = configuracionTarifaria;
        _ciudades = ciudades;
        _consecutivoRemesa = consecutivoRemesa;
        _unidadDeTrabajo = unidadDeTrabajo;
    }

    public async Task<EnvioDto> RegistrarAsync(RegistrarEnvioSolicitudDto solicitud, string usuarioActual, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(solicitud);

        var remitenteSolicitud = solicitud.Remitente
            ?? throw new ValidacionAplicacionException("DATOS_INVALIDOS", "Los datos del remitente son obligatorios.");
        var destinatarioSolicitud = solicitud.Destinatario
            ?? throw new ValidacionAplicacionException("DATOS_INVALIDOS", "Los datos del destinatario son obligatorios.");
        var paqueteSolicitud = solicitud.Paquete
            ?? throw new ValidacionAplicacionException("DATOS_INVALIDOS", "Los datos del paquete son obligatorios.");

        ConfirmarCamposCompletos(remitenteSolicitud, "remitente");
        ConfirmarCamposCompletos(destinatarioSolicitud, "destinatario");

        if (paqueteSolicitud.Largo is null || paqueteSolicitud.Ancho is null || paqueteSolicitud.Alto is null ||
            paqueteSolicitud.Peso is null || paqueteSolicitud.ValorDeclarado is null)
        {
            throw new ValidacionAplicacionException("DATOS_INVALIDOS", "Las dimensiones, el peso y el valor declarado del paquete son obligatorios.");
        }

        var ciudadOrigenId = remitenteSolicitud.CiudadId!.Value;
        var ciudadDestinoId = destinatarioSolicitud.CiudadId!.Value;

        if (!await _ciudades.ExisteAsync(ciudadOrigenId, cancellationToken))
        {
            throw new ValidacionAplicacionException("CIUDAD_NO_EXISTE", "La ciudad de origen seleccionada no existe en el catálogo.");
        }

        if (!await _ciudades.ExisteAsync(ciudadDestinoId, cancellationToken))
        {
            throw new ValidacionAplicacionException("CIUDAD_NO_EXISTE", "La ciudad de destino seleccionada no existe en el catálogo.");
        }

        var configuracion = await _configuracionTarifaria.ObtenerAsync(cancellationToken);

        var remitente = CrearPersona(remitenteSolicitud);
        var destinatario = CrearPersona(destinatarioSolicitud);
        var paquete = Paquete.Crear(
            paqueteSolicitud.Largo.Value,
            paqueteSolicitud.Ancho.Value,
            paqueteSolicitud.Alto.Value,
            paqueteSolicitud.Peso.Value,
            paqueteSolicitud.ValorDeclarado.Value);

        var liquidacion = LiquidadorEnvio.Liquidar(paquete, configuracion);

        long numeroRemesa;
        await _unidadDeTrabajo.IniciarTransaccionAsync(cancellationToken);
        try
        {
            numeroRemesa = await _consecutivoRemesa.ObtenerSiguienteAsync(cancellationToken);
            var envio = Envio.Crear(
                numeroRemesa,
                DateTime.UtcNow,
                usuarioActual,
                remitente,
                destinatario,
                paquete,
                liquidacion);

            await _envios.AgregarAsync(envio, cancellationToken);
            await _unidadDeTrabajo.GuardarCambiosAsync(cancellationToken);
            await _unidadDeTrabajo.ConfirmarTransaccionAsync(cancellationToken);
        }
        catch
        {
            await _unidadDeTrabajo.RevertirTransaccionAsync(cancellationToken);
            throw;
        }

        return await _envios.ObtenerPorRemesaAsync(numeroRemesa, cancellationToken)
            ?? throw new NoEncontradoException("REMESA_NO_ENCONTRADA", $"No se encontró la remesa {numeroRemesa}.");
    }

    public async Task<IReadOnlyList<EnvioDto>> ListarAsync(CancellationToken cancellationToken)
    {
        return await _envios.ListarAsync(cancellationToken);
    }

    public async Task<EnvioDto> ObtenerPorRemesaAsync(long numeroRemesa, CancellationToken cancellationToken)
    {
        var envio = await _envios.ObtenerPorRemesaAsync(numeroRemesa, cancellationToken);
        return envio ?? throw new NoEncontradoException("REMESA_NO_ENCONTRADA", $"No existe una remesa con número {numeroRemesa}.");
    }

    private static void ConfirmarCamposCompletos(PersonaSolicitudDto persona, string rol)
    {
        if (persona.TipoDocumento is null)
        {
            throw new ValidacionAplicacionException("DATOS_INVALIDOS", $"El tipo de documento del {rol} es obligatorio.");
        }

        if (string.IsNullOrWhiteSpace(persona.NumeroDocumento) ||
            string.IsNullOrWhiteSpace(persona.PrimerNombre) ||
            string.IsNullOrWhiteSpace(persona.PrimerApellido) ||
            string.IsNullOrWhiteSpace(persona.Direccion) ||
            string.IsNullOrWhiteSpace(persona.Telefono) ||
            persona.CiudadId is null)
        {
            throw new ValidacionAplicacionException("DATOS_INVALIDOS", $"Faltan datos obligatorios del {rol}.");
        }
    }

    private static DatosPersona CrearPersona(PersonaSolicitudDto persona)
    {
        var documento = DocumentoIdentidad.Crear(persona.TipoDocumento!.Value, persona.NumeroDocumento);
        return DatosPersona.Crear(
            documento,
            persona.PrimerNombre,
            persona.SegundoNombre,
            persona.PrimerApellido,
            persona.SegundoApellido,
            persona.CiudadId!.Value,
            persona.Direccion,
            persona.Telefono);
    }
}
