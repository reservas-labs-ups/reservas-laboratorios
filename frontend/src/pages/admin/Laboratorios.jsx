import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Image as ImageIcon } from "lucide-react";
import {
    obtenerLaboratorios,
    crearLaboratorio,
    actualizarLaboratorio,
    eliminarLaboratorio,
    subirFotoLaboratorio,
    obtenerUrlFoto,
} from "../../services/laboratorioService.js";
import "./style/laboratorios.css";

const formularioVacio = {
    nombre: "",
    ubicacion: "",
    capacidad: "",
    estado: "D",
    software: "",
};

const estadosLaboratorio = {
    D: { nombre: "Disponible", clase: "disponible" },
    M: { nombre: "En mantenimiento", clase: "mantenimiento" },
};

function Laboratorios() {
    const [laboratorios, setLaboratorios] = useState(null);
    const [errorCarga, setErrorCarga] = useState("");
    const [errorAccion, setErrorAccion] = useState("");
    const [laboratorioEditando, setLaboratorioEditando] = useState(null);
    const [formulario, setFormulario] = useState(formularioVacio);
    const [archivoFoto, setArchivoFoto] = useState(null);
    const [vistaPrevia, setVistaPrevia] = useState("");
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [errorFormulario, setErrorFormulario] = useState("");
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        async function cargarLaboratorios() {
            try {
                setLaboratorios(await obtenerLaboratorios());
            } catch (err) {
                setErrorCarga(err.message);
            }
        }

        cargarLaboratorios();
    }, []);

    useEffect(() => {
        if (!archivoFoto) {
            setVistaPrevia("");
            return undefined;
        }

        const url = URL.createObjectURL(archivoFoto);
        setVistaPrevia(url);
        return () => URL.revokeObjectURL(url);
    }, [archivoFoto]);

    function abrirCrear() {
        setLaboratorioEditando(null);
        setFormulario(formularioVacio);
        setArchivoFoto(null);
        setErrorFormulario("");
        setMostrarFormulario(true);
    }

    function abrirEditar(laboratorio) {
        setLaboratorioEditando(laboratorio);
        setFormulario({ ...formularioVacio, ...laboratorio });
        setArchivoFoto(null);
        setErrorFormulario("");
        setMostrarFormulario(true);
    }

    function cerrarFormulario() {
        setMostrarFormulario(false);
        setLaboratorioEditando(null);
        setFormulario(formularioVacio);
        setArchivoFoto(null);
        setErrorFormulario("");
    }

    function seleccionarFoto(evento) {
        const archivo = evento.target.files?.[0] ?? null;
        setErrorFormulario("");

        if (!archivo) {
            setArchivoFoto(null);
            return;
        }

        const tiposPermitidos = ["image/jpeg", "image/png", "image/webp"];
        if (!tiposPermitidos.includes(archivo.type)) {
            setErrorFormulario("La foto debe ser JPG, PNG o WEBP.");
            evento.target.value = "";
            setArchivoFoto(null);
            return;
        }

        if (archivo.size > 2 * 1024 * 1024) {
            setErrorFormulario("La foto no puede pesar más de 2 MB.");
            evento.target.value = "";
            setArchivoFoto(null);
            return;
        }

        setArchivoFoto(archivo);
    }

    async function guardarLaboratorio(evento) {
        evento.preventDefault();
        setGuardando(true);
        setErrorFormulario("");
        setErrorAccion("");

        let laboratorioGuardado;
        try {
            const datos = { ...formulario, capacidad: Number(formulario.capacidad) };
            laboratorioGuardado = laboratorioEditando
                ? await actualizarLaboratorio(laboratorioEditando.codigo, datos)
                : await crearLaboratorio(datos);
        } catch (err) {
            setErrorFormulario(err.message);
            setGuardando(false);
            return;
        }

        if (archivoFoto) {
            try {
                laboratorioGuardado = await subirFotoLaboratorio(laboratorioGuardado.codigo, archivoFoto);
            } catch (err) {
                setErrorAccion(`Los datos se guardaron, pero no se pudo subir la foto: ${err.message}`);
            }
        }

        setLaboratorios((actuales) => {
            const listaActual = actuales ?? [];
            const actualizados = laboratorioEditando
                ? listaActual.map((lab) => lab.codigo === laboratorioGuardado.codigo ? laboratorioGuardado : lab)
                : [...listaActual, laboratorioGuardado];
            return actualizados.sort((a, b) => a.codigo - b.codigo);
        });
        cerrarFormulario();
        setGuardando(false);
    }

    async function borrarLaboratorio(laboratorio) {
        if (!window.confirm(`¿Eliminar el laboratorio "${laboratorio.nombre}"?`)) return;

        try {
            await eliminarLaboratorio(laboratorio.codigo);
            setLaboratorios((actuales) => actuales.filter((actual) => actual.codigo !== laboratorio.codigo));
            setErrorAccion("");
        } catch (err) {
            setErrorAccion(`No se pudo eliminar el laboratorio: ${err.message}`);
        }
    }

    return (
        <section className="dashboard-admin">
            <header className="dashboard-page-header">
                <div className="laboratorios-titulo-fila">
                    <h1>Laboratorios</h1>
                    <button className="btn-agregar-laboratorio" type="button" onClick={abrirCrear}>
                        <Plus size={18} />
                        <span>Agregar laboratorio</span>
                    </button>
                </div>
                <p>Administra los espacios, su capacidad, software y fotografías.</p>
            </header>

            <section className="dashboard-laboratorios">
                <header className="dashboard-header">
                    <h1>Laboratorios registrados</h1>
                </header>

                {errorAccion && <p className="laboratorios-error" role="alert">{errorAccion}</p>}

                <table>
                    <thead>
                        <tr>
                            <th>Foto</th>
                            <th>Id</th>
                            <th>Nombre</th>
                            <th>Ubicación</th>
                            <th>Capacidad</th>
                            <th>Software</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {errorCarga ? (
                            <tr><td colSpan="8">No se pudieron cargar los laboratorios: {errorCarga}</td></tr>
                        ) : laboratorios === null ? (
                            <tr><td colSpan="8">Cargando laboratorios...</td></tr>
                        ) : laboratorios.length === 0 ? (
                            <tr><td colSpan="8">No hay laboratorios registrados.</td></tr>
                        ) : (
                            laboratorios.map((laboratorio) => {
                                const estado = estadosLaboratorio[laboratorio.estado] ?? {
                                    nombre: laboratorio.estado,
                                    clase: "desconocido",
                                };

                                return (
                                    <tr key={laboratorio.codigo}>
                                        <td>
                                            {laboratorio.foto ? (
                                                <img className="miniatura-laboratorio" src={obtenerUrlFoto(laboratorio.foto)} alt={`Foto de ${laboratorio.nombre}`} />
                                            ) : (
                                                <span className="sin-foto-laboratorio" aria-label="Sin foto"><ImageIcon size={20} /></span>
                                            )}
                                        </td>
                                        <td>{laboratorio.codigo}</td>
                                        <td>{laboratorio.nombre}</td>
                                        <td>{laboratorio.ubicacion}</td>
                                        <td>{laboratorio.capacidad} personas</td>
                                        <td>{laboratorio.software}</td>
                                        <td><span className={`etiqueta-estado-laboratorio ${estado.clase}`}>{estado.nombre}</span></td>
                                        <td>
                                            <div className="acciones-laboratorio">
                                                <button className="btn-icono-laboratorio editar" type="button" aria-label={`Editar ${laboratorio.nombre}`} title="Editar laboratorio" onClick={() => abrirEditar(laboratorio)}>
                                                    <Pencil size={17} />
                                                </button>
                                                <button className="btn-icono-laboratorio eliminar" type="button" aria-label={`Eliminar ${laboratorio.nombre}`} title="Eliminar laboratorio" onClick={() => borrarLaboratorio(laboratorio)}>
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
                <div className="modal-laboratorio-fondo" onMouseDown={(evento) => {
                    if (evento.target === evento.currentTarget && !guardando) cerrarFormulario();
                }}>
                    <section className="modal-laboratorio" role="dialog" aria-modal="true" aria-labelledby="titulo-formulario-laboratorio">
                        <header className="modal-laboratorio-encabezado">
                            <h2 id="titulo-formulario-laboratorio">{laboratorioEditando ? "Editar laboratorio" : "Agregar laboratorio"}</h2>
                            <button className="btn-cerrar-modal-laboratorio" type="button" aria-label="Cerrar" onClick={cerrarFormulario} disabled={guardando}>
                                <X size={20} />
                            </button>
                        </header>

                        <form className="formulario-laboratorio" onSubmit={guardarLaboratorio}>
                            <label>
                                Nombre
                                <input name="nombre" value={formulario.nombre} onChange={(evento) => setFormulario({ ...formulario, nombre: evento.target.value })} required />
                            </label>
                            <label>
                                Ubicación
                                <input name="ubicacion" value={formulario.ubicacion} onChange={(evento) => setFormulario({ ...formulario, ubicacion: evento.target.value })} required />
                            </label>
                            <label>
                                Capacidad
                                <input name="capacidad" type="number" min="1" step="1" value={formulario.capacidad} onChange={(evento) => setFormulario({ ...formulario, capacidad: evento.target.value })} required />
                            </label>
                            <label>
                                Software
                                <textarea name="software" rows="3" value={formulario.software} onChange={(evento) => setFormulario({ ...formulario, software: evento.target.value })} required />
                            </label>
                            <label>
                                Estado
                                <select name="estado" value={formulario.estado} onChange={(evento) => setFormulario({ ...formulario, estado: evento.target.value })} required>
                                    <option value="D">Disponible</option>
                                    <option value="M">En mantenimiento</option>
                                </select>
                            </label>
                            <label>
                                Foto <span>JPG, PNG o WEBP. Máximo 2 MB.</span>
                                <input name="foto" type="file" accept="image/jpeg,image/png,image/webp" onChange={seleccionarFoto} />
                            </label>

                            {(vistaPrevia || laboratorioEditando?.foto) && (
                                <div className="vista-previa-laboratorio">
                                    <img
                                        src={vistaPrevia || obtenerUrlFoto(laboratorioEditando.foto)}
                                        alt="Vista previa de la foto del laboratorio"
                                    />
                                    {vistaPrevia && <span>Vista previa de la nueva foto</span>}
                                </div>
                            )}

                            {errorFormulario && <p className="laboratorios-error" role="alert">{errorFormulario}</p>}

                            <footer className="formulario-laboratorio-acciones">
                                <button className="btn-cancelar-laboratorio" type="button" onClick={cerrarFormulario} disabled={guardando}>Cancelar</button>
                                <button className="btn-guardar-laboratorio" type="submit" disabled={guardando}>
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

export default Laboratorios;
