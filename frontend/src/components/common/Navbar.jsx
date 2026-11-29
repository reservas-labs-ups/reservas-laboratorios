import { Bell } from "lucide-react";
import "./style/Navbar.css";

function Navbar({ rol }) {
  const saludos = {
    Admin: "Bienvenido, Administrador",
    Estudiante: "Bienvenido, Estudiante",
    Docente: "Bienvenido, Docente",
  };

  return (
    <header className="navbar-main">
      <div className="navbar-titulo">
        <h1>{saludos[rol]}</h1>
        <span>
          Gestiona los laboratorios, equipos, reservas y los usuarios del
          sistema
        </span>
      </div>

      <div className="navbar-notification">
        <button id="navbar-btn-notification">
          <Bell />
        </button>
      </div>
    </header>
  );
}

export default Navbar;
