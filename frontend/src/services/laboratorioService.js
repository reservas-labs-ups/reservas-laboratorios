import api from './api.js'

function obtenerLaboratorios(){
    return api.get('/laboratorios')
};

export {obtenerLaboratorios};