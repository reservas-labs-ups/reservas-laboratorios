import api from "./api";

export function obtenerResumenReservas() {
  return api.get("/reservas/resumen");
}

export function obtenerReservas(){
  return api.get("/reservas");
}

export function crearReserva(reserva) {
  return api.post("/reservas", reserva);
}

export function cambiarEstado(reserva){
  return api.patch(`/reservas/${reserva.codigo}/estado`,reserva);
}
