import {
  PcCase,
  LogOut,
  LayoutDashboard,
  Users,
  Building2,
  CalendarDays,
  AlertTriangle,
  FileBarChart,
  Clock3,
} from "lucide-react";

import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { NOMBRE_ROL } from "../../utils/roles";
import logotipo from "../../assets/logotipo.png";
import "./style/Sidebar.css";

const menus = {
  Admin: [
    { nombre: "Dashboard", ruta: "/admin", icono: LayoutDashboard },
    { nombre: "Usuarios", ruta: "/admin/usuarios", icono: Users },
    { nombre: "Laboratorios", ruta: "/admin/laboratorios", icono: Building2 },
    { nombre: "Equipos", ruta: "/admin/equipos", icono: PcCase },
    { nombre: "Reservas", ruta: "/admin/reservas", icono: CalendarDays },
    { nombre: "Horarios", ruta: "/admin/horarios", icono: Clock3 },
    { nombre: "Incidencias", ruta: "/admin/incidencias", icono: AlertTriangle },
    { nombre: "Reportes", ruta: "/admin/reportes", icono: FileBarChart },
  ],

  Docente: [
    { nombre: "Dashboard", ruta: "/docente", icono: LayoutDashboard },
    { nombre: "Laboratorios", ruta: "/docente/laboratorios", icono: Building2 },
    { nombre: "Reservas", ruta: "/docente/reservas", icono: CalendarDays },
    {
      nombre: "Incidencias",
      ruta: "/docente/incidencias",
      icono: AlertTriangle,
    },
  ],

  Estudiante: [
    { nombre: "Dashboard", ruta: "/estudiante", icono: LayoutDashboard },
    { nombre: "Reservas", ruta: "/estudiante/reservas", icono: CalendarDays },
    {
      nombre: "Incidencias",
      ruta: "/estudiante/incidencias",
      icono: AlertTriangle,
    },
  ],
};

function Sidebar({ rol, abierto, onNavegar }) {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const opciones = menus[rol] || [];

  function cerrarSesion() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <aside className={`sidebar ${abierto ? "abierta" : ""}`} data-rol={usuario?.rol}>
      <header className="sidebar-header">
        <img src={logotipo} alt="Universidad Politécnica Salesiana" />

        <div className="descp-text">
          <h1>LabReservas</h1>
        </div>
      </header>

      <div className="sidebar-usuario">
        <span className="sidebar-rol">{NOMBRE_ROL[usuario?.rol]}</span>
      </div>

      <nav className="sidebar-nav">
        {opciones.map((opcion) => {
          const Icono = opcion.icono;

          return (
            <NavLink
              to={opcion.ruta}
              key={opcion.ruta}
              onClick={onNavegar}
              end={opcion.ruta === `/${rol?.toLowerCase()}`}
            >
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
