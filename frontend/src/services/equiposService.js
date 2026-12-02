import api from "./api";

export const obtenerEquipos = () => api.get("/equipos");
export const obtenerEquiposDisponibles = ({ laboratorio, dia, horario }) =>
  api.get(`/equipos/disponibles?${new URLSearchParams({ laboratorio, dia, horario })}`);
export const crearEquipo = (equipo) => api.post("/equipos", equipo);
export const actualizarEquipo = (codigo, equipo) => api.put(`/equipos/${codigo}`, equipo);
export const eliminarEquipo = (codigo) => api.delete(`/equipos/${codigo}`);
