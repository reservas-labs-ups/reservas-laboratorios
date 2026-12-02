import api from "./api";

export const obtenerReservas = () => api.get("/reservas");
export const obtenerResumenReservas = () => api.get("/reservas/resumen");
export const crearReserva = (reserva) => api.post("/reservas", reserva);
export const cancelarReserva = (codigo) => api.patch(`/reservas/${codigo}/cancelar`);
export const aprobarReserva = (codigo, mensaje) => api.patch(`/reservas/${codigo}/aprobar`, { mensaje });
export const rechazarReserva = (codigo, mensaje) => api.patch(`/reservas/${codigo}/rechazar`, { mensaje });
