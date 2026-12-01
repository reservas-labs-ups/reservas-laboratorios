import { Routes, Route, Navigate } from "react-router";

import ProtectedRoute from "./ProtectedRoute";
import { useAuth } from "../hooks/useAuth";
import { ROLES, RUTA_INICIO } from "../utils/roles";

import Login from "../pages/auth/Login";
import NotFound from "../pages/NotFound";

import AdminLayout from "../layouts/AdminLayout";
import DocenteLayout from "../layouts/DocenteLayout";
import EstudianteLayout from "../layouts/EstudianteLayout";

import DashboardAdmin from "../pages/admin/DashboardAdmin.jsx";
import DashboardDocente from "../pages/docente/DashboardDocente.jsx";
import DashboardEstudiante from "../pages/estudiante/DashboardEstudiante";

import ReservasAdmin from "../pages/admin/Reservas.jsx";
import UsuariosAdmin from "../pages/admin/Usuarios.jsx";
import IncidenciasAdmin from "../pages/admin/Incidencias.jsx";
import LabsAdmin from "../pages/admin/Laboratorios.jsx";
import EquiposAdmin from "../pages/admin/Equipos.jsx";
import ReportesAdmin from "../pages/admin/Reportes.jsx";
import HorariosAdmin from "../pages/admin/Horarios.jsx";

import ReservasEstudiante from "../pages/estudiante/Reservas";
import IncidenciasEstudiante from "../pages/estudiante/Incidencias";

import Reservas from "../pages/docente/Reservas";
import Incidencias from "../pages/docente/Incidencias";
import LaboratoriosDocente from "../pages/docente/Laboratorios.jsx";

function RutaLogin() {
  const { usuario, cargando } = useAuth();

  if (cargando) return <p className="estado-sesion">Verificando sesión…</p>;

  return usuario ? (
    <Navigate to={RUTA_INICIO[usuario.rol]} replace />
  ) : (
    <Login />
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RutaLogin />} />

      <Route element={<ProtectedRoute rolesPermitidos={[ROLES.ADMIN]} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardAdmin />} />
          <Route path="reservas" element={<ReservasAdmin />} />
          <Route path="usuarios" element={<UsuariosAdmin />} />
          <Route path="incidencias" element={<IncidenciasAdmin />} />
          <Route path="laboratorios" element={<LabsAdmin />} />
          <Route path="equipos" element={<EquiposAdmin />} />
          <Route path="reportes" element={<ReportesAdmin />} />
          <Route path="horarios" element={<HorariosAdmin />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute rolesPermitidos={[ROLES.DOCENTE]} />}>
        <Route path="/docente" element={<DocenteLayout />}>
          <Route index element={<DashboardDocente />} />
          <Route path="laboratorios" element={<LaboratoriosDocente />} />
          <Route path="reservas" element={<Reservas />} />
          <Route path="incidencias" element={<Incidencias />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute rolesPermitidos={[ROLES.ESTUDIANTE]} />}>
        <Route path="/estudiante" element={<EstudianteLayout />}>
          <Route index element={<DashboardEstudiante />} />
          <Route path="reservas" element={<ReservasEstudiante />} />
          <Route path="incidencias" element={<IncidenciasEstudiante />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
