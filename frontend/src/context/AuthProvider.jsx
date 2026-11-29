import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./authContext";
import * as authService from "../services/authService";
import { configurarExpiracion } from "../services/api";

function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  const logout = useCallback(() => {
    authService.logout();
    setUsuario(null);
  }, []);

  useEffect(() => {
    configurarExpiracion(logout);

    authService
      .obtenerPerfil()
      .then(setUsuario)
      .catch(logout)
      .finally(() => setCargando(false));
  }, [logout]);

  const login = useCallback(async (username, contrasenia) => {
    const usuarioLogueado = await authService.login(username, contrasenia);
    setUsuario(usuarioLogueado);
    return usuarioLogueado;
  }, []);

  const valor = useMemo(() => ({ usuario, cargando, login, logout }), [usuario, cargando, login, logout]);

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
