import {obtenerUsuarios} from '../services/usuarios.service.js'

async function listarUsuarios(req, res){
    try{

        const usuarios = await obtenerUsuarios();
        res.json(usuarios);

    }catch{
        res.status(500).json({ error: error.message});
    }

}

export { listarUsuarios };