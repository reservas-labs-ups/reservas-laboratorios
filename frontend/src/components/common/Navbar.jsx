import { Menu } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import NotificationPanel from "./NotificationPanel.jsx";
import "./style/Navbar.css";

const DESCRIPCIONES = {
  Admin: "Gestiona los laboratorios, equipos, reservas y usuarios del sistema",
  Docente: "Consulta laboratorios, administra tus reservas y reporta incidencias",
  Estudiante: "Reserva equipos, gestiona tus reservas y reporta incidencias",
};

function Navbar({ rol, onAbrirMenu }) {
  const { usuario } = useAuth();

  return (
    <header className="navbar-main" data-rol={rol}>
      <button className="btn-menu" type="button" aria-label="Abrir menú" onClick={onAbrirMenu}>
        <Menu />
      </button>

      <div className="navbar-titulo">
        <h1>Bienvenido, {usuario?.nombre}</h1>
        <span>{DESCRIPCIONES[rol]}</span>
      </div>

      <div className="navbar-notification">
        <NotificationPanel />
      </div>
    </header>
  );
}

export default Navbar;
