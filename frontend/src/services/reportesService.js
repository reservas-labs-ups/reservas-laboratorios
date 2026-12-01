import api from './api.js';

export const obtenerOcupacion = (desde, hasta) => {
  const parametros = new URLSearchParams({ desde, hasta });
  return api.get(`/reportes/ocupacion?${parametros}`);
};

export const obtenerEquiposConIncidencias = (limite = 5) =>
  api.get(`/reportes/equipos-incidencias?limite=${limite}`);
