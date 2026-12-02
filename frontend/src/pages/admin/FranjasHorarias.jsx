import { useEffect, useState } from "react";
import { Clock3, Pencil, Plus, Save, Trash2 } from "lucide-react";
import {
  actualizarHorario,
  asignarHorarios,
  crearHorario,
  eliminarHorario,
  obtenerHorarios,
} from "../../services/horarioService.js";
import Modal from "../../components/ui/Modal.jsx";
import { textoFranja } from "../../utils/fechas.js";

const FRANJA_VACIA = { horaInicio: "", horaFinal: "" };

function FranjasHorarias({ laboratorios, horarios, onCambio }) {
  const [nueva, setNueva] = useState(FRANJA_VACIA);
  const [editando, setEditando] = useState(null);
  const [laboratorioCodigo, setLaboratorioCodigo] = useState("");
  const [seleccionadas, setSeleccionadas] = useState([]);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  const laboratorioActivo = laboratorioCodigo || String(laboratorios[0]?.codigo ?? "");

  useEffect(() => {
    if (!laboratorioActivo) return;
    obtenerHorarios(laboratorioActivo)
      .then((franjas) => setSeleccionadas(franjas.map((franja) => franja.codigo)))
      .catch((err) => setError(err.message));
  }, [laboratorioActivo, horarios]);

  async function ejecutar(accion, textoExito) {
    setError("");
    setMensaje("");
    try {
      await accion();
      setMensaje(textoExito);
      await onCambio();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function guardarNueva(evento) {
    evento.preventDefault();
    const creada = await ejecutar(
      () => crearHorario({ horaInicio: Number(nueva.horaInicio), horaFinal: Number(nueva.horaFinal) }),
      "Franja creada y asignada a todos los laboratorios."
    );
    if (creada) setNueva(FRANJA_VACIA);
  }

  async function guardarEdicion(evento) {
    evento.preventDefault();
    const guardada = await ejecutar(
      () =>
        actualizarHorario(editando.codigo, {
          horaInicio: Number(editando.horaInicio),
          horaFinal: Number(editando.horaFinal),
        }),
      "Franja actualizada."
    );
    if (guardada) setEditando(null);
  }

  function borrar(horario) {
    if (!window.confirm(`¿Eliminar la franja ${textoFranja(horario)}?`)) return;
    ejecutar(() => eliminarHorario(horario.codigo), "Franja eliminada.");
  }

  function alternar(codigo) {
    setSeleccionadas((actuales) =>
      actuales.includes(codigo) ? actuales.filter((actual) => actual !== codigo) : [...actuales, codigo]
    );
  }

  return (
    <section className="horarios-panel">
      <header className="dashboard-header">
        <Clock3 />
        <div>
          <h2>Franjas horarias de atención</h2>
          <p>Define las franjas y elige en cuáles atiende cada laboratorio.</p>
        </div>
      </header>

      <div className="franjas-grid">
        <div>
          <form className="formulario-franja" onSubmit={guardarNueva}>
            <label>
              Inicio
              <input
                type="number"
                min="0"
                max="23"
                required
                value={nueva.horaInicio}
                onChange={(evento) => setNueva({ ...nueva, horaInicio: evento.target.value })}
              />
            </label>
            <label>
              Fin
              <input
                type="number"
                min="1"
                max="24"
                required
                value={nueva.horaFinal}
                onChange={(evento) => setNueva({ ...nueva, horaFinal: evento.target.value })}
              />
            </label>
            <button className="btn-nuevo-horario" type="submit">
              <Plus size={17} /> Agregar
            </button>
          </form>

          <ul className="lista-franjas">
            {horarios.map((horario) => (
              <li key={horario.codigo}>
                <span>{textoFranja(horario)}</span>
                <div>
                  <button type="button" aria-label={`Editar ${textoFranja(horario)}`} onClick={() => setEditando(horario)}>
                    <Pencil size={16} />
                  </button>
                  <button type="button" aria-label={`Eliminar ${textoFranja(horario)}`} onClick={() => borrar(horario)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="atencion-laboratorio">
          <label>
            Laboratorio
            <select value={laboratorioActivo} onChange={(evento) => setLaboratorioCodigo(evento.target.value)}>
              {laboratorios.map((laboratorio) => (
                <option key={laboratorio.codigo} value={laboratorio.codigo}>
                  {laboratorio.nombre}
                </option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend>Franjas en las que atiende</legend>
            {horarios.map((horario) => (
              <label key={horario.codigo} className="opcion-franja">
                <input
                  type="checkbox"
                  checked={seleccionadas.includes(horario.codigo)}
                  onChange={() => alternar(horario.codigo)}
                />
                {textoFranja(horario)}
              </label>
            ))}
          </fieldset>
          <button
            className="btn-nuevo-horario"
            type="button"
            onClick={() => ejecutar(() => asignarHorarios(laboratorioActivo, seleccionadas), "Franjas de atención guardadas.")}
          >
            <Save size={17} /> Guardar franjas del laboratorio
          </button>
        </div>
      </div>

      {error && (
        <p className="horarios-mensaje error" role="alert">
          {error}
        </p>
      )}
      {mensaje && (
        <p className="horarios-mensaje exito" role="status">
          {mensaje}
        </p>
      )}

      {editando && (
        <Modal titulo="Editar franja" onCerrar={() => setEditando(null)}>
          <form className="formulario-modal" onSubmit={guardarEdicion}>
            <label>
              Hora de inicio
              <input
                type="number"
                min="0"
                max="23"
                required
                value={editando.horaInicio}
                onChange={(evento) => setEditando({ ...editando, horaInicio: evento.target.value })}
              />
            </label>
            <label>
              Hora final
              <input
                type="number"
                min="1"
                max="24"
                required
                value={editando.horaFinal}
                onChange={(evento) => setEditando({ ...editando, horaFinal: evento.target.value })}
              />
            </label>
            <footer className="formulario-modal-acciones">
              <button type="button" onClick={() => setEditando(null)}>
                Cancelar
              </button>
              <button type="submit">Guardar</button>
            </footer>
          </form>
        </Modal>
      )}
    </section>
  );
}

export default FranjasHorarias;
