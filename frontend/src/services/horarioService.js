import api from "./api.js";

export const obtenerHorarios = () => api.get("/horarios");
export const crearHorario = (horario) => api.post("/horarios", horario);
export const actualizarHorario = (codigo, horario) => api.put(`/horarios/${codigo}`, horario);
export const eliminarHorario = (codigo) => api.delete(`/horarios/${codigo}`);

