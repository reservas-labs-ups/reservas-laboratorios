import api, { API_URL } from './api.js'

function obtenerLaboratorios(){
    return api.get('/laboratorios')
};

function crearLaboratorio(laboratorio){
    return api.post('/laboratorios', laboratorio);
}

function actualizarLaboratorio(codigo, laboratorio){
    return api.put(`/laboratorios/${codigo}`, laboratorio);
}

function eliminarLaboratorio(codigo){
    return api.delete(`/laboratorios/${codigo}`);
}

function subirFotoLaboratorio(codigo, archivo){
    const formulario = new FormData();
    formulario.append('foto', archivo);
    return api.postFormData(`/laboratorios/${codigo}/foto`, formulario);
}

function obtenerUrlFoto(foto){
    if (!foto) return '';
    if (/^https?:\/\//i.test(foto)) return foto;

    const baseServidor = new URL(API_URL, window.location.origin);
    baseServidor.pathname = baseServidor.pathname.replace(/\/api\/?$/, '');
    return new URL(foto, baseServidor.origin).href;
}

export {
    obtenerLaboratorios,
    crearLaboratorio,
    actualizarLaboratorio,
    eliminarLaboratorio,
    subirFotoLaboratorio,
    obtenerUrlFoto,
};
