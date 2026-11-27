import db from '../../database/connection.js'

async function obtenerUsuarios(){

    try{

        const stmt = db.prepare(`
            SELECT 
                usu_codigo AS codigo,
                usu_cedula AS cedula,
                usu_nombre AS nombre,
                usu_username AS username,
                usu_rol AS rol
            FROM LAB_USUARIOS
            ORDER BY usu_nombre;
        `);

        const usuarios = stmt.all();

        return usuarios;
    }catch(error){
        throw error;
    }
}

export {obtenerUsuarios} ; 