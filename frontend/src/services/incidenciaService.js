import api from './api.js'

export const obtenerIncidencias = (filtros = {}) => {
    const parametros = new URLSearchParams(Object.entries(filtros).filter(([, valor]) => valor));
    return api.get(`/incidencias${parametros.size ? `?${parametros}` : ''}`);
};
export const obtenerIncidencia = (codigo) => api.get(`/incidencias/${codigo}`);
export const crearIncidencia = (datos) => api.post('/incidencias', datos);
export const actualizarIncidencia = (codigo, datos) => api.put(`/incidencias/${codigo}`, datos);
export const gestionarIncidencia = (codigo, datos) => api.patch(`/incidencias/${codigo}`, datos);
export const eliminarIncidencia = (codigo) => api.delete(`/incidencias/${codigo}`);
