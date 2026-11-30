import api from "./api";

export function obtenerResumenReservas() {
  return api.get("/reservas/resumen");
}

export function obtenerTodas(){
  return api.get("/reservas");
}
