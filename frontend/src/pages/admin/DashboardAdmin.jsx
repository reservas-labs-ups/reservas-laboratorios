import {
  PcCase,
  Monitor,
  Calendar,
  TriangleExclamationPoint,
} from "lucide-react";

function DashboardAdmin() {
  <section className="dashboard-admin">
    <section className="dashboard-resumen">
      <aside className="aside-dashboard-card">
        <div className="icon-resumen-card">
          <PcCase />
        </div>

        <div className="desc-resumen-card">
          <h1>Laboratorios</h1>
          <h2>4</h2>
          <span>Operativos</span>
        </div>
      </aside>

      <aside className="aside-dashboard-card">
        <div className="icon-resumen-card">
          <Monitor />
        </div>

        <div className="desc-resumen-card">
          <h1>Equipos</h1>
          <h2>96</h2>
          <span>Disponibles: 86</span>
        </div>
      </aside>

      <aside className="aside-dashboard-card">
        <div className="icon-resumen-card">
          <Calendar />
        </div>

        <div className="desc-resumen-card">
          <h1>Reservas</h1>
          <h2>12</h2>
          <span>Pendientes: 5</span>
        </div>
      </aside>

      <aside className="aside-dashboard-card">
        <div className="icon-resumen-card">
          <TriangleExclamationPoint />
        </div>

        <div className="desc-resumen-card">
          <h1>Incidencias</h1>
          <h2>3</h2>
          <span>Pendientes: 2</span>
        </div>
      </aside>
    </section>

    <section className="dashboar-rerservas">
      <header className="dashboard-header">
        <Calendar />
        <h1>Solicitudes de reservas pendientes</h1>
      </header>
    </section>
  </section>;
}

export default DashboardAdmin;
