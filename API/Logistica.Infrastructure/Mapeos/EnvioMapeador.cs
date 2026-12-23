using Logistica.Application.Contratos.Configuracion;
using Logistica.Application.Contratos.Envios;
using Logistica.Domain.Documentos;
using Logistica.Domain.Envios;
using Logistica.Infrastructure.Persistencia.Entidades;

namespace Logistica.Infrastructure.Mapeos;

public static class EnvioMapeador
{
    public static EnvioEntity AEntidad(Envio envio)
    {
        return new EnvioEntity
        {
            NumeroRemesa = envio.NumeroRemesa,
            FechaCreacionUtc = envio.FechaCreacionUtc,
            UsuarioCreacion = envio.UsuarioCreacion,

            RemitenteTipoDocumento = envio.Remitente.Documento.Tipo,
            RemitenteNumeroDocumento = envio.Remitente.Documento.Numero,
            RemitentePrimerNombre = envio.Remitente.PrimerNombre,
            RemitenteSegundoNombre = envio.Remitente.SegundoNombre,
            RemitentePrimerApellido = envio.Remitente.PrimerApellido,
            RemitenteSegundoApellido = envio.Remitente.SegundoApellido,
            RemitenteCiudadId = envio.Remitente.CiudadId,
            RemitenteDireccion = envio.Remitente.Direccion,
            RemitenteTelefono = envio.Remitente.Telefono,

            DestinatarioTipoDocumento = envio.Destinatario.Documento.Tipo,
            DestinatarioNumeroDocumento = envio.Destinatario.Documento.Numero,
            DestinatarioPrimerNombre = envio.Destinatario.PrimerNombre,
            DestinatarioSegundoNombre = envio.Destinatario.SegundoNombre,
            DestinatarioPrimerApellido = envio.Destinatario.PrimerApellido,
            DestinatarioSegundoApellido = envio.Destinatario.SegundoApellido,
            DestinatarioCiudadId = envio.Destinatario.CiudadId,
            DestinatarioDireccion = envio.Destinatario.Direccion,
            DestinatarioTelefono = envio.Destinatario.Telefono,

            Largo = envio.Paquete.Largo,
            Ancho = envio.Paquete.Ancho,
            Alto = envio.Paquete.Alto,
            VolumenM3 = envio.Paquete.Volumen,
            PesoKg = envio.Paquete.Peso,
            ValorDeclarado = envio.Paquete.ValorDeclarado,

            ValorBruto = envio.Liquidacion.ValorBruto,
            PorcentajeRecargo = envio.Liquidacion.PorcentajeRecargo,
            CargoValorDeclarado = envio.Liquidacion.CargoValorDeclarado,
            Subtotal = envio.Liquidacion.Subtotal,
            TasaIvaPorcentaje = envio.Liquidacion.TasaIvaPorcentaje,
            Iva = envio.Liquidacion.Iva,
            TotalPagar = envio.Liquidacion.TotalPagar
        };
    }

    public static EnvioDto ADto(EnvioEntity entidad, IReadOnlyDictionary<int, CiudadDto> ciudades)
    {
        return new EnvioDto
        {
            NumeroRemesa = entidad.NumeroRemesa,
            FechaCreacionUtc = DateTime.SpecifyKind(entidad.FechaCreacionUtc, DateTimeKind.Utc),
            UsuarioCreacion = entidad.UsuarioCreacion,
            Remitente = ADtoPersona(
                entidad.RemitenteTipoDocumento,
                entidad.RemitenteNumeroDocumento,
                entidad.RemitentePrimerNombre,
                entidad.RemitenteSegundoNombre,
                entidad.RemitentePrimerApellido,
                entidad.RemitenteSegundoApellido,
                entidad.RemitenteCiudadId,
                entidad.RemitenteDireccion,
                entidad.RemitenteTelefono,
                ciudades),
            Destinatario = ADtoPersona(
                entidad.DestinatarioTipoDocumento,
                entidad.DestinatarioNumeroDocumento,
                entidad.DestinatarioPrimerNombre,
                entidad.DestinatarioSegundoNombre,
                entidad.DestinatarioPrimerApellido,
                entidad.DestinatarioSegundoApellido,
                entidad.DestinatarioCiudadId,
                entidad.DestinatarioDireccion,
                entidad.DestinatarioTelefono,
                ciudades),
            Paquete = new PaqueteDetalleDto
            {
                Largo = entidad.Largo,
                Ancho = entidad.Ancho,
                Alto = entidad.Alto,
                VolumenM3 = entidad.VolumenM3,
                PesoKg = entidad.PesoKg,
                ValorDeclarado = entidad.ValorDeclarado
            },
            Liquidacion = new LiquidacionDto
            {
                ValorBruto = entidad.ValorBruto,
                PorcentajeRecargo = entidad.PorcentajeRecargo,
                CargoValorDeclarado = entidad.CargoValorDeclarado,
                Subtotal = entidad.Subtotal,
                TasaIvaPorcentaje = entidad.TasaIvaPorcentaje,
                Iva = entidad.Iva,
                TotalPagar = entidad.TotalPagar
            }
        };
    }

    private static PersonaDetalleDto ADtoPersona(
        TipoDocumento tipoDocumento,
        string numeroDocumento,
        string primerNombre,
        string? segundoNombre,
        string primerApellido,
        string? segundoApellido,
        int ciudadId,
        string direccion,
        string telefono,
        IReadOnlyDictionary<int, CiudadDto> ciudades)
    {
        ciudades.TryGetValue(ciudadId, out var ciudad);
        return new PersonaDetalleDto
        {
            TipoDocumento = tipoDocumento,
            NumeroDocumento = numeroDocumento,
            PrimerNombre = primerNombre,
            SegundoNombre = segundoNombre,
            PrimerApellido = primerApellido,
            SegundoApellido = segundoApellido,
            CiudadId = ciudadId,
            Ciudad = ciudad?.Nombre ?? string.Empty,
            Departamento = ciudad?.Departamento ?? string.Empty,
            Direccion = direccion,
            Telefono = telefono
        };
    }
}
