using Logistica.Domain.Comun;
using Logistica.Domain.Paquetes;
using Logistica.Domain.Personas;
using Logistica.Domain.Tarifas;

namespace Logistica.Domain.Envios;

public sealed class Envio
{
    public long NumeroRemesa { get; }
    public DateTime FechaCreacionUtc { get; }
    public string UsuarioCreacion { get; }
    public DatosPersona Remitente { get; }
    public DatosPersona Destinatario { get; }
    public Paquete Paquete { get; }
    public ResultadoLiquidacion Liquidacion { get; }

    private Envio(
        long numeroRemesa,
        DateTime fechaCreacionUtc,
        string usuarioCreacion,
        DatosPersona remitente,
        DatosPersona destinatario,
        Paquete paquete,
        ResultadoLiquidacion liquidacion)
    {
        NumeroRemesa = numeroRemesa;
        FechaCreacionUtc = fechaCreacionUtc;
        UsuarioCreacion = usuarioCreacion;
        Remitente = remitente;
        Destinatario = destinatario;
        Paquete = paquete;
        Liquidacion = liquidacion;
    }

    public static Envio Crear(
        long numeroRemesa,
        DateTime fechaCreacionUtc,
        string usuarioCreacion,
        DatosPersona remitente,
        DatosPersona destinatario,
        Paquete paquete,
        ResultadoLiquidacion liquidacion)
    {
        if (numeroRemesa <= 0)
        {
            throw new DatosInvalidosException("REMESA_INVALIDA", "El número de remesa debe ser positivo.");
        }

        if (string.IsNullOrWhiteSpace(usuarioCreacion))
        {
            throw new DatosInvalidosException("USUARIO_INVALIDO", "El usuario de creación es obligatorio.");
        }

        ArgumentNullException.ThrowIfNull(remitente);
        ArgumentNullException.ThrowIfNull(destinatario);
        ArgumentNullException.ThrowIfNull(paquete);
        ArgumentNullException.ThrowIfNull(liquidacion);

        return new Envio(
            numeroRemesa,
            fechaCreacionUtc,
            usuarioCreacion,
            remitente,
            destinatario,
            paquete,
            liquidacion);
    }
}
