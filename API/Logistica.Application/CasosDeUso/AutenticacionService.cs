using Logistica.Application.Contratos.Autenticacion;
using Logistica.Application.Excepciones;
using Logistica.Application.Puertos.Entrada;
using Logistica.Application.Puertos.Salida;

namespace Logistica.Application.CasosDeUso;

public sealed class AutenticacionService : IAutenticacionUseCase
{
    private readonly IUsuarioRepository _usuarios;
    private readonly IPasswordHasher _passwordHasher;
    private readonly IGeneradorTokenJwt _generadorTokenJwt;

    public AutenticacionService(
        IUsuarioRepository usuarios,
        IPasswordHasher passwordHasher,
        IGeneradorTokenJwt generadorTokenJwt)
    {
        _usuarios = usuarios;
        _passwordHasher = passwordHasher;
        _generadorTokenJwt = generadorTokenJwt;
    }

    public async Task<LoginRespuestaDto> LoginAsync(LoginSolicitudDto solicitud, CancellationToken cancellationToken)
    {
        var nombreUsuario = solicitud.Usuario.Trim();
        var usuario = await _usuarios.ObtenerPorNombreUsuarioAsync(nombreUsuario, cancellationToken);

        if (usuario is null || !usuario.Activo || !_passwordHasher.Verificar(solicitud.Password, usuario.HashContrasena))
        {
            throw new CredencialesInvalidasException("Usuario o contraseña incorrectos.");
        }

        var token = _generadorTokenJwt.Generar(usuario);
        return new LoginRespuestaDto
        {
            Token = token.Token,
            ExpiraEnUtc = token.ExpiraEnUtc,
            Usuario = new UsuarioSesionDto
            {
                Usuario = usuario.NombreUsuario,
                NombreCompleto = usuario.NombreCompleto,
                Rol = usuario.Rol
            }
        };
    }
}
