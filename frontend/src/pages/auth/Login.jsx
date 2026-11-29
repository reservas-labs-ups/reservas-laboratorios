import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Eye, EyeOff } from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { RUTA_INICIO } from "../../utils/roles";
import bannerUPS from "../../assets/baner.ups.png";
import imagenLaboratorio from "../../assets/imagen-laboratorio.jpeg";
import "./Login.css";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [contrasenia, setContrasenia] = useState("");
  const [verContrasenia, setVerContrasenia] = useState(false);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!username.trim() || !contrasenia) {
      setError("Ingrese su usuario y su contraseña.");
      return;
    }

    setEnviando(true);
    try {
      const usuario = await login(username.trim(), contrasenia);

      // Si venía de una página de su propio panel, vuelve a ella; si no, a su inicio
      const inicio = RUTA_INICIO[usuario.rol];
      const desde = location.state?.desde;
      navigate(desde?.startsWith(inicio) ? desde : inicio, { replace: true });
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  }

  return (
    <div className="login">
      <section className="login-portada" style={{ "--foto": `url(${imagenLaboratorio})` }}>
        <img className="login-banner" src={bannerUPS} alt="Universidad Politécnica Salesiana" />
        <div className="login-portada-texto">
          <h1>Laboratorios de Computación</h1>
          <p>Reserva laboratorios y equipos, revisa tus solicitudes y reporta daños desde un solo lugar.</p>
        </div>
      </section>

      <main className="login-panel">
        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <h2>Iniciar sesión</h2>
          <p className="login-ayuda">Ingresa con el usuario y la contraseña que te asignó el administrador.</p>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <label className="login-campo">
            <span>Usuario</span>
            <input
              type="text"
              name="username"
              autoComplete="username"
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={enviando}
            />
          </label>

          <label className="login-campo">
            <span>Contraseña</span>
            <div className="login-contrasenia">
              <input
                type={verContrasenia ? "text" : "password"}
                name="contrasenia"
                autoComplete="current-password"
                value={contrasenia}
                onChange={(e) => setContrasenia(e.target.value)}
                disabled={enviando}
              />
              <button
                type="button"
                onClick={() => setVerContrasenia((v) => !v)}
                aria-label={verContrasenia ? "Ocultar contraseña" : "Mostrar contraseña"}
                aria-pressed={verContrasenia}
              >
                {verContrasenia ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          <button type="submit" className="login-boton" disabled={enviando}>
            {enviando ? "Ingresando…" : "Iniciar sesión"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default Login;
