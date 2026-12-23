export interface UsuarioSesion {
  usuario: string;
  nombreCompleto: string;
  rol: string;
}

export interface Sesion {
  token: string;
  expiraEnUtc: string;
  usuario: UsuarioSesion;
}

export interface CredencialesLogin {
  usuario: string;
  password: string;
}
