import api from "./api.js";

export const obtenerHorarios = (laboratorio) =>
  api.get(laboratorio ? `/horarios?laboratorio=${laboratorio}` : "/horarios");
export const crearHorario = (horario) => api.post("/horarios", horario);
export const actualizarHorario = (codigo, horario) => api.put(`/horarios/${codigo}`, horario);
export const eliminarHorario = (codigo) => api.delete(`/horarios/${codigo}`);
export const asignarHorarios = (laboratorio, horarios) =>
  api.put(`/laboratorios/${laboratorio}/horarios`, { horarios });
