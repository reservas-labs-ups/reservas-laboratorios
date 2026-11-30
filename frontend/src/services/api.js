// Cliente HTTP único para todo el frontend: agrega el token y maneja los errores
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api";

const TOKEN_KEY = "token";

export const obtenerToken = () => localStorage.getItem(TOKEN_KEY);
export const guardarToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const borrarToken = () => localStorage.removeItem(TOKEN_KEY);

// El AuthProvider registra aquí qué hacer cuando la sesión expira
let alExpirarSesion = () => {};
export function configurarExpiracion(callback) {
  alExpirarSesion = callback;
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function request(metodo, ruta, body) {
  const esFormulario = typeof FormData !== "undefined" && body instanceof FormData;
  const headers = esFormulario ? {} : { "Content-Type": "application/json" };
  const token = obtenerToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, {
      method: metodo,
      headers,
      body: body === undefined ? undefined : esFormulario ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose.");
  }

  // 204 No Content (por ejemplo, al eliminar)
  if (respuesta.status === 204) return null;

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    // Token vencido o inválido: se cierra la sesión (excepto en el propio login)
    if (respuesta.status === 401 && token) {
      alExpirarSesion();
    }
    throw new ApiError(respuesta.status, datos?.error ?? "Ocurrió un error inesperado");
  }

  return datos;
}

const api = {
  get: (ruta) => request("GET", ruta),
  post: (ruta, body) => request("POST", ruta, body),
  put: (ruta, body) => request("PUT", ruta, body),
  patch: (ruta, body) => request("PATCH", ruta, body),
  delete: (ruta) => request("DELETE", ruta),
  postFormData: (ruta, body) => request("POST", ruta, body),
};

export default api;
