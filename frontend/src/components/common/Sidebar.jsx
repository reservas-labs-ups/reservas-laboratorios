import { PcCase, LogOut } from "lucide-react";
import bannerUPS from "../../assets/baner.ups.png";
import "./style/Sidebar.css";

function Sidebar() {
  return (
    <aside className="sidebar">
      <header className="sidebar-header">
        <img src={bannerUPS} alt="Banner UPS" />

        <div className="descp-header">
          <PcCase size={28} />

          <div className="descp-text">
            <h1>Laboratorios UPS</h1>
          </div>
        </div>
      </header>

      <nav className="sidebar-nav"></nav>

      <footer className="sidebar-footer">
        <button>
          <LogOut size={25} />
          Cerrar Sesión
        </button>
      </footer>
    </aside>
  );
}

export default Sidebar;
