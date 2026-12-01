import api from "./api.js";

export const obtenerBloqueos = () => api.get("/bloqueos");
export const crearBloqueo = (bloqueo) => api.post("/bloqueos", bloqueo);
export const eliminarBloqueo = (codigo) => api.delete(`/bloqueos/${codigo}`);
