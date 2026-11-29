import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { RUTA_INICIO } from "../utils/roles";

// Guard de rutas: exige sesión y, si se indica, un rol permitido.
// Uso: <Route element={<ProtectedRoute rolesPermitidos={["A"]} />}> ... </Route>
function ProtectedRoute({ rolesPermitidos }) {
  const { usuario, cargando } = useAuth();
  const location = useLocation();

  if (cargando) {
    return <p className="estado-sesion">Verificando sesión…</p>;
  }

  if (!usuario) {
    // Se recuerda a dónde quería ir para volver ahí después del login
    return <Navigate to="/" replace state={{ desde: location.pathname }} />;
  }

  if (rolesPermitidos && !rolesPermitidos.includes(usuario.rol)) {
    // Un estudiante que escribe /admin en la URL vuelve a su propio panel
    return <Navigate to={RUTA_INICIO[usuario.rol]} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
