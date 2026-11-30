import api from './api'

export function obtenerEquipos(){
    return api.get('/equipos');
}