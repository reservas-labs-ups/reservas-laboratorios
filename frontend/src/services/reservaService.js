import api from "./api";

export function obtenerResumenReservas() {
  return api.get("/reservas/resumen");
}

export function obtenerReservas(){
  return api.get("/reservas");
}

export function cambiarEstado(reserva){
  console.log(reserva.codigo);
  return api.patch(`/reservas/${reserva.codigo}/estado`,reserva)
}
