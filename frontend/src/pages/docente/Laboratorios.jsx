import { useEffect, useState } from "react";
import { Building2, MapPin, Monitor, Users } from "lucide-react";
import { NavLink } from "react-router";
import {
  obtenerLaboratorios,
  obtenerUrlFoto,
} from "../../services/laboratorioService.js";
import { obtenerEquipos } from "../../services/equiposService.js";
import imgLab from "../../assets/imagen-laboratorio.jpeg";
import "./style/laboratorios.css";

function Laboratorios() {
  const [laboratorios, setLaboratorios] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([obtenerLaboratorios(), obtenerEquipos()])
      .then(([labs, listaEquipos]) => {
        setLaboratorios(labs);
        setEquipos(listaEquipos);
      })
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  return (
    <section className="laboratorios-docente">
      <header>
        <h1>Laboratorios</h1>
        <p>
          Consulta espacios, capacidad y equipamiento antes de solicitar una
          reserva.
        </p>
      </header>
      {error && (
        <p className="mensaje-pagina-docente error" role="alert">
          No se pudieron cargar los laboratorios: {error}
        </p>
      )}
      {cargando ? (
        <p>Cargando laboratorios...</p>
      ) : laboratorios.length ? (
        <div className="tarjetas-laboratorios-docente">
          {laboratorios.map((lab) => {
            const equiposLab = equipos.filter(
              (equipo) => equipo.laboratorioCodigo === lab.codigo,
            );
            const disponibles = equiposLab.filter(
              (equipo) => equipo.estado === "O",
            ).length;
            return (
              <article className="tarjeta-laboratorio-docente" key={lab.codigo}>
                <img
                  src={obtenerUrlFoto(lab.foto) || imgLab}
                  alt={lab.nombre}
                  onError={(evento) => {
                    evento.currentTarget.src = imgLab;
                  }}
                />
                <div className="contenido-tarjeta-laboratorio">
                  <div className="estado-lab-docente">
                    <span
                      className={
                        lab.estado === "D" ? "disponible" : "mantenimiento"
                      }
                    >
                      {lab.estado === "D" ? "Disponible" : "En mantenimiento"}
                    </span>
                  </div>
                  <h2>{lab.nombre}</h2>
                  <p className="ubicacion-lab-docente">
                    <MapPin size={16} />
                    {lab.ubicacion}
                  </p>
                  <div className="datos-lab-docente">
                    <span>
                      <Users size={16} />
                      Capacidad: {lab.capacidad}
                    </span>
                    <span>
                      <Monitor size={16} />
                      Equipos operativos: {disponibles}/{equiposLab.length}
                    </span>
                  </div>
                  <p className="software-lab-docente">
                    <strong>Software:</strong>{" "}
                    {lab.software || "No especificado"}
                  </p>
                  <NavLink
                    to={`/docente/reservas?laboratorio=${lab.codigo}`}
                    className="btn-ver-reserva-docente"
                  >
                    <Building2 size={17} />
                    Solicitar este laboratorio
                  </NavLink>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p>No hay laboratorios registrados.</p>
      )}
    </section>
  );
}

export default Laboratorios;
