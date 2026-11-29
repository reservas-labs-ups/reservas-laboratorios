import api, { guardarToken, borrarToken, obtenerToken } from "./api";

// Devuelve el usuario y deja el token guardado para las siguientes peticiones
export async function login(username, contrasenia) {
  const { token, usuario } = await api.post("/auth/login", { username, contrasenia });
  guardarToken(token);
  return usuario;
}

export function logout() {
  borrarToken();
}

// Comprueba con el backend que el token guardado siga siendo válido
export async function obtenerPerfil() {
  if (!obtenerToken()) return null;
  return api.get("/auth/perfil");
}
