import { useCallback, useEffect, useState } from "react";
import { Bell, CheckCheck, X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth.js";
import { marcarTodasLeidas, obtenerNotificaciones } from "../../services/notificationService.js";

function NotificationPanel() {
  const { usuario } = useAuth();
  const [notificaciones, setNotificaciones] = useState([]);
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState("");
  const noLeidas = notificaciones.filter((notificacion) => notificacion.estado === "N").length;

  const cargar = useCallback(async () => {
    if (!usuario?.codigo) return;
    try {
      setNotificaciones(await obtenerNotificaciones());
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [usuario?.codigo]);

  useEffect(() => {
    cargar();
    const intervalo = window.setInterval(cargar, 15000);
    return () => window.clearInterval(intervalo);
  }, [cargar]);

  async function marcarLeidas() {
    try {
      await marcarTodasLeidas(usuario.codigo);
      setNotificaciones((actuales) => actuales.map((notificacion) => ({ ...notificacion, estado: "L" })));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="panel-notificaciones">
      <button className="btn-notificaciones" type="button" aria-label={`Notificaciones, ${noLeidas} sin leer`} aria-expanded={abierto} onClick={() => setAbierto((actual) => !actual)}>
        <Bell />{noLeidas > 0 && <span className="contador-notificaciones">{noLeidas > 99 ? "99+" : noLeidas}</span>}
      </button>
      {abierto && <section className="lista-notificaciones" aria-label="Notificaciones">
        <header><div><h2>Notificaciones</h2><span>{noLeidas} sin leer</span></div><button type="button" aria-label="Cerrar notificaciones" onClick={() => setAbierto(false)}><X size={18} /></button></header>
        {error && <p className="error-notificaciones">{error}</p>}
        {noLeidas > 0 && <button className="marcar-notificaciones-leidas" type="button" onClick={marcarLeidas}><CheckCheck size={16} />Marcar todas como leídas</button>}
        <div className="items-notificaciones">
          {notificaciones.length ? notificaciones.slice(0, 12).map((notificacion) => <article className={notificacion.estado === "N" ? "notificacion sin-leer" : "notificacion"} key={notificacion.codigo}>
            <p>{notificacion.mensaje}</p><time>{new Date(notificacion.fecha.replace(" ", "T")).toLocaleString("es-EC")}</time>
          </article>) : !error && <p className="sin-notificaciones">No tienes notificaciones.</p>}
        </div>
      </section>}
    </div>
  );
}

export default NotificationPanel;
