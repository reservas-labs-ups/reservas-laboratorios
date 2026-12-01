import api from './api'

export function obtenerEquipos() { return api.get('/equipos'); }
export function crearEquipo(equipo) { return api.post('/equipos', equipo); }
export function actualizarEquipo(codigo, equipo) { return api.put(`/equipos/${codigo}`, equipo); }
export function eliminarEquipo(codigo) { return api.delete(`/equipos/${codigo}`); }
