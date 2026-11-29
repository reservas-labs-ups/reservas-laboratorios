import { PcCase, LogOut } from "lucide-react";
import { useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { NOMBRE_ROL } from "../../utils/roles";
import bannerUPS from "../../assets/baner.ups.png";
import "./style/Sidebar.css";

function Sidebar() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  function cerrarSesion() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    // data-rol cambia los colores según el panel (ver Sidebar.css)
    <aside className="sidebar" data-rol={usuario?.rol}>
      <header className="sidebar-header">
        <img src={bannerUPS} alt="Banner UPS" />

        <div className="descp-header">
          <PcCase size={28} />

          <div className="descp-text">
            <h1>Laboratorios UPS</h1>
          </div>
        </div>
      </header>

      <div className="sidebar-usuario">
        <strong>{usuario?.nombre}</strong>
        <span className="sidebar-rol">{NOMBRE_ROL[usuario?.rol]}</span>
      </div>

      <nav className="sidebar-nav"></nav>

      <footer className="sidebar-footer">
        <button type="button" onClick={cerrarSesion}>
          <LogOut size={25} />
          Cerrar Sesión
        </button>
      </footer>
    </aside>
  );
}

export default Sidebar;
