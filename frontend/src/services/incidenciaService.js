import api from './api.js'

function obtenerIncidencias(){
    return api.get('/incidencias')
};

export {obtenerIncidencias};