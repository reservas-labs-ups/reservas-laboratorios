import api from './api.js'

function obtenerUsuarios(){
    return api.get('/usuarios');
}

export {obtenerUsuarios};