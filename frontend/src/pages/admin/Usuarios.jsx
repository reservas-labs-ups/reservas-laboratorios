import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import {
    obtenerUsuarios,
    crearUsuario,
    actualizarUsuario,
    eliminarUsuario,
} from "../../services/usuarioService.js";
import "./style/usuarios.css";

const rolesUsuario = {
    A: { nombre: "Administrador", clase: "administrador" },
    E: { nombre: "Estudiante", clase: "estudiante" },
    D: { nombre: "Docente", clase: "docente" },
};

const formularioVacio = {
    cedula: "",
    nombre: "",
    username: "",
    contrasenia: "",
    rol: "E",
};

function Usuarios() {
    const { usuario: usuarioActual } = useAuth();
    const [todosUsuarios, setUsuarios] = useState(null);
    const [error, setError] = useState("");
    const [usuarioEditando, setUsuarioEditando] = useState(null);
    const [formulario, setFormulario] = useState(formularioVacio);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [errorFormulario, setErrorFormulario] = useState("");
    const [errorAccion, setErrorAccion] = useState("");
    const [guardando, setGuardando] = useState(false);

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

    function abrirCrear() {
        setUsuarioEditando(null);
        setFormulario(formularioVacio);
        setErrorFormulario("");
        setMostrarFormulario(true);
    }

    function abrirEditar(usuario) {
        setUsuarioEditando(usuario);
        setFormulario({ ...formularioVacio, ...usuario, contrasenia: "" });
        setErrorFormulario("");
        setMostrarFormulario(true);
    }

    function cerrarFormulario() {
        setUsuarioEditando(null);
        setFormulario(formularioVacio);
        setErrorFormulario("");
        setMostrarFormulario(false);
    }

    async function guardarUsuario(evento) {
        evento.preventDefault();
        setGuardando(true);
        setErrorFormulario("");

        const datos = { ...formulario };
        if (usuarioEditando && !datos.contrasenia) delete datos.contrasenia;

        try {
            const usuarioGuardado = usuarioEditando
                ? await actualizarUsuario(usuarioEditando.codigo, datos)
                : await crearUsuario(datos);

            setUsuarios((actuales) => usuarioEditando
                ? actuales.map((usuario) => usuario.codigo === usuarioEditando.codigo ? usuarioGuardado : usuario)
                : [...actuales, usuarioGuardado].sort((a, b) => a.nombre.localeCompare(b.nombre, "es")));
            cerrarFormulario();
        } catch (err) {
            setErrorFormulario(err.message);
        } finally {
            setGuardando(false);
        }
    }

    async function borrarUsuario(usuario) {
        if (String(usuario.codigo) === String(usuarioActual?.codigo)) {
            window.alert("Este es el usuario actual y no se puede eliminar.");
            return;
        }

        const confirmar = window.confirm(`¿Eliminar al usuario ${usuario.nombre}?`);
        if (!confirmar) return;

        try {
            await eliminarUsuario(usuario.codigo);
            setUsuarios((actuales) => actuales.filter((actual) => actual.codigo !== usuario.codigo));
            setErrorAccion("");
        } catch (err) {
            setErrorAccion(`No se pudo eliminar al usuario: ${err.message}`);
        }
    }

    return (
        <section className="dashboard-admin">
            <header className="dashboard-page-header">
                <div className="usuarios-titulo-fila">
                    <h1>Usuarios</h1>
                    <button className="btn-agregar-usuario" type="button" onClick={abrirCrear}>
                        <Plus size={18} />
                        <span>Agregar usuario</span>
                    </button>
                </div>
                <p>Consulta los usuarios registrados en el sistema.</p>
            </header>

            <section className="dashboard-usuarios">
                <header className="dashboard-header">
                    <h1>Usuarios registrados</h1>
                </header>

                {errorAccion && <p className="usuarios-error" role="alert">{errorAccion}</p>}

                <table>
                    <thead>
                        <tr>
                            <th>Id</th>
                            <th>Nombre</th>
                            <th>Usuario</th>
                            <th>Rol</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {error ? (
                            <tr>
                                <td colSpan="5">No se pudieron cargar los usuarios: {error}</td>
                            </tr>
                        ) : todosUsuarios === null ? (
                            <tr>
                                <td colSpan="5">Cargando usuarios...</td>
                            </tr>
                        ) : todosUsuarios.length === 0 ? (
                            <tr>
                                <td colSpan="5">No hay usuarios registrados.</td>
                            </tr>
                        ) : (
                            todosUsuarios.map((usuario) => {
                                const rol = rolesUsuario[usuario.rol];

                                return (
                                    <tr key={usuario.codigo}>
                                        <td>{usuario.codigo}</td>
                                        <td>{usuario.nombre}</td>
                                        <td>{usuario.username}</td>
                                        <td>
                                            <span className={`etiqueta-rol ${rol?.clase ?? "desconocido"}`}>
                                                {rol?.nombre ?? usuario.rol}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="acciones-usuario">
                                                <button className="btn-icono-usuario editar" type="button" aria-label={`Editar a ${usuario.nombre}`} title="Editar usuario" onClick={() => abrirEditar(usuario)}>
                                                    <Pencil size={17} />
                                                </button>
                                                <button className="btn-icono-usuario eliminar" type="button" aria-label={`Eliminar a ${usuario.nombre}`} title="Eliminar usuario" onClick={() => borrarUsuario(usuario)}>
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </section>

            {mostrarFormulario && (
                <div className="modal-usuario-fondo" onMouseDown={(evento) => {
                    if (evento.target === evento.currentTarget) cerrarFormulario();
                }}>
                    <section className="modal-usuario" role="dialog" aria-modal="true" aria-labelledby="titulo-formulario-usuario">
                        <header className="modal-usuario-encabezado">
                            <h2 id="titulo-formulario-usuario">{usuarioEditando ? "Editar usuario" : "Agregar usuario"}</h2>
                            <button className="btn-cerrar-modal-usuario" type="button" aria-label="Cerrar" onClick={cerrarFormulario}>
                                <X size={20} />
                            </button>
                        </header>

                        <form className="formulario-usuario" onSubmit={guardarUsuario}>
                            <label>
                                Cédula
                                <input name="cedula" value={formulario.cedula} onChange={(evento) => setFormulario({ ...formulario, cedula: evento.target.value })} required />
                            </label>
                            <label>
                                Nombre
                                <input name="nombre" value={formulario.nombre} onChange={(evento) => setFormulario({ ...formulario, nombre: evento.target.value })} required />
                            </label>
                            <label>
                                Usuario
                                <input name="username" value={formulario.username} onChange={(evento) => setFormulario({ ...formulario, username: evento.target.value })} required />
                            </label>
                            <label>
                                Contraseña {usuarioEditando && <span>(dejar vacía para conservarla)</span>}
                                <input name="contrasenia" type="password" value={formulario.contrasenia} onChange={(evento) => setFormulario({ ...formulario, contrasenia: evento.target.value })} required={!usuarioEditando} autoComplete="new-password" />
                            </label>
                            <label>
                                Rol
                                <select name="rol" value={formulario.rol} onChange={(evento) => setFormulario({ ...formulario, rol: evento.target.value })} required>
                                    <option value="A">Administrador</option>
                                    <option value="E">Estudiante</option>
                                    <option value="D">Docente</option>
                                </select>
                            </label>

                            {errorFormulario && <p className="usuarios-error" role="alert">{errorFormulario}</p>}

                            <footer className="formulario-usuario-acciones">
                                <button className="btn-cancelar-usuario" type="button" onClick={cerrarFormulario}>Cancelar</button>
                                <button className="btn-guardar-usuario" type="submit" disabled={guardando}>
                                    {guardando ? "Guardando..." : "Guardar"}
                                </button>
                            </footer>
                        </form>
                    </section>
                </div>
            )}
        </section>
    );
}

export default Usuarios;
