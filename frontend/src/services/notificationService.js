import api from "./api.js";

export const obtenerNotificaciones = () => api.get("/notificaciones");
export const marcarTodasLeidas = (usuarioCodigo) => api.patch(`/notificaciones/usuario/${usuarioCodigo}/leidas`);
