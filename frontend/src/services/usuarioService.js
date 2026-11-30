import api from './api.js'

function obtenerUsuarios(){
    return api.get('/usuarios');
}

function crearUsuario(usuario){
    return api.post('/usuarios', usuario);
}

function actualizarUsuario(codigo, usuario){
    return api.put(`/usuarios/${codigo}`, usuario);
}

function eliminarUsuario(codigo){
    return api.delete(`/usuarios/${codigo}`);
}

export {obtenerUsuarios, crearUsuario, actualizarUsuario, eliminarUsuario};
