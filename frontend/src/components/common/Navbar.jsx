import { Bell } from "lucide-react";
import "./style/Navbar.css";

function Navbar({ rol }) {
  const saludos = {
    Admin: "Bienvenido, Administrador",
    Estudiante: "Bienvenido, Estudiante",
    Docente: "Bienvenido, Docente",
  };

  const descripciones = {
    Admin:
      "Gestiona los laboratorios, equipos, reservas y usuarios del sistema",
    Docente:
      "Consulta laboratorios, administra tus reservas y reporta incidencias",
    Estudiante:
      "Consulta espacios disponibles, gestiona tus reservas y reporta incidencias",
  };

  return (
    <header className="navbar-main" data-rol={rol}>
      <div className="navbar-titulo">
        <h1>{saludos[rol]}</h1>
        <span>{descripciones[rol]}</span>
      </div>

      <div className="navbar-notification">
        <button id="navbar-btn-notification" type="button">
          <Bell />
        </button>
      </div>
    </header>
  );
}

export default Navbar;
