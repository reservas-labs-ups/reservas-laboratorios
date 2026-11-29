import {
  PcCase,
  LogOut,
  LayoutDashboard,
  Users,
  Building2,
  CalendarDays,
  AlertTriangle,
  FileBarChart,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { NOMBRE_ROL } from "../../utils/roles";
import bannerUPS from "../../assets/baner.ups.png";
import "./style/Sidebar.css";

const menus = {
  Admin: [
    { nombre: "Dashboard", ruta: "/dashboardAdmin", icono: LayoutDashboard },
    { nombre: "Usuarios", ruta: "/dashboardAdmin/usuarios", icono: Users },
    {
      nombre: "Laboratorios",
      ruta: "/dashboardAdmin/laboratorios",
      icono: Building2,
    },
    {
      nombre: "Reservas",
      ruta: "/dashboardAdmin/reservas",
      icono: CalendarDays,
    },
    {
      nombre: "Incidencias",
      ruta: "/dashboardAdmin/incidencias",
      icono: AlertTriangle,
    },
    {
      nombre: "Reportes",
      ruta: "/dashboardAdmin/reportes",
      icono: FileBarChart,
    },
  ],

  Docente: [
    { nombre: "Dashboard", ruta: "/dashboardDocente", icono: LayoutDashboard },
    {
      nombre: "Laboratorios",
      ruta: "/dashboardDocente/laboratorios",
      icono: Building2,
    },
    {
      nombre: "Reservas",
      ruta: "/dashboardDocente/reservas",
      icono: CalendarDays,
    },
    {
      nombre: "Incidencias",
      ruta: "/dashboardDocente/incidencias",
      icono: AlertTriangle,
    },
  ],

  Estudiante: [
    {
      nombre: "Dashboard",
      ruta: "/dashboardEstudiante",
      icono: LayoutDashboard,
    },
    {
      nombre: "Laboratorios",
      ruta: "/dashboardEstudiante/laboratorios",
      icono: Building2,
    },
    {
      nombre: "Reservas",
      ruta: "/dashboardEstudiante/reservas",
      icono: CalendarDays,
    },
    {
      nombre: "Incidencias",
      ruta: "/dashboardEstudiante/incidencias",
      icono: AlertTriangle,
    },
  ],
};

function Sidebar({ rol }) {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const opciones = menus[rol] || [];

  function cerrarSesion() {
    logout();
    navigate("/", { replace: true });
  }

  return (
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

      <nav className="sidebar-nav">
        {opciones.map((opcion) => {
          const Icono = opcion.icono;

          return (
            <NavLink to={opcion.ruta} key={opcion.ruta}>
              <Icono size={20} />
              <span>{opcion.nombre}</span>
            </NavLink>
          );
        })}
      </nav>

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