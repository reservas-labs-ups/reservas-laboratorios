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
import DashboardEstudiante from "../pages/estudiante/DashboardEstudiante.jsx";

import ReservasAdmin from "../pages/admin/Reservas.jsx";
import UsuariosAdmin from "../pages/admin/Usuarios.jsx";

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
          <Route path="usuarios" element={<UsuariosAdmin />}/>
        </Route>
      </Route>

      <Route element={<ProtectedRoute rolesPermitidos={[ROLES.DOCENTE]} />}>
        <Route path="/docente" element={<DocenteLayout />}>
          <Route index element={<DashboardDocente />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute rolesPermitidos={[ROLES.ESTUDIANTE]} />}>
        <Route path="/estudiante" element={<EstudianteLayout />}>
          <Route index element={<DashboardEstudiante />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
