import { useState, useEffect } from "react";
import { obtenerUsuarios } from "../../services/usuarioService.js";

function Usuarios() {
    const [todosUsuarios, setUsuarios] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function cargarUsuarios() {
            try {
                const datos = await obtenerUsuarios();
                setUsuarios(datos);
            } catch (err) {
                setError(err.message);
            }
        }

        cargarUsuarios();
    }, []);

    if (error) return <p>Error: {error}</p>;

    return (
        <>
            <h1>Usuarios</h1>
            {todosUsuarios.map((u) => (
                <p key={u.codigo}>
                    {u.nombre} ({u.username}) - Rol: {u.rol}
                </p>
            ))}
        </>
    );
}

export default Usuarios;