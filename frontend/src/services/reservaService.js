import api from "./api";

export function obtenerResumenReservas() {
  return api.get("/reservas/resumen");
}

export function obtenerReservas(){
  return api.get("/reservas");
}
