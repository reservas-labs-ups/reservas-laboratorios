import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { RUTA_INICIO } from "../../utils/roles";
import fondo from "../../assets/fondo.jpg";
import logo from "../../assets/logo.png";
import "./Login.css";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState("");
  const [contrasenia, setContrasenia] = useState("");
  const [error, setError] = useState("");
  const [mostrarAyuda, setMostrarAyuda] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function iniciarSesion(evento) {
    evento.preventDefault();
    setError("");

    if (!username.trim() || !contrasenia) {
      setError("Ingrese su usuario y su contraseña.");
      return;
    }

    setEnviando(true);
    try {
      const usuario = await login(username.trim(), contrasenia);
      const inicio = RUTA_INICIO[usuario.rol];
      const desde = location.state?.desde;
      navigate(desde?.startsWith(inicio) ? desde : inicio, { replace: true });
    } catch (err) {
      setError(err.message);
      setEnviando(false);
    }
  }

  return (
    <main className="login" style={{ "--fondo-login": `url(${fondo})` }}>
      <section className="login-tarjeta">
        <form className="login-formulario" onSubmit={iniciarSesion} noValidate>
          <header className="login-marca">
            <img className="login-logo" src={logo} alt="" />
            <div>
              <strong>LabReservas</strong>
              <span>Universidad Politécnica Salesiana</span>
            </div>
          </header>

          <h1>Iniciar sesión</h1>

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <input
            className="login-campo"
            type="text"
            name="username"
            placeholder="Usuario"
            aria-label="Usuario"
            autoComplete="username"
            autoFocus
            value={username}
            onChange={(evento) => setUsername(evento.target.value)}
            disabled={enviando}
          />

          <input
            className="login-campo"
            type="password"
            name="contrasenia"
            placeholder="Contraseña"
            aria-label="Contraseña"
            autoComplete="current-password"
            value={contrasenia}
            onChange={(evento) => setContrasenia(evento.target.value)}
            disabled={enviando}
          />

          <button
            type="button"
            className="login-enlace"
            aria-expanded={mostrarAyuda}
            onClick={() => setMostrarAyuda((actual) => !actual)}
          >
            ¿No puede acceder a su cuenta?
          </button>
          {mostrarAyuda && (
            <p className="login-ayuda">Comuníquese con el administrador de laboratorios para restablecer su acceso.</p>
          )}

          <button type="submit" className="login-boton" disabled={enviando}>
            {enviando ? "Ingresando…" : "Ingresar"}
          </button>
        </form>

        <footer className="login-pie">Bienvenidos a LabReservas UPS</footer>
      </section>
    </main>
  );
}

export default Login;
