import {
  AlertTriangle,
  Flame,
  CheckCircle,
  List,
  Plus,
  Search,
  Pencil,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import "./style/incidencias.css";

function Incidencias() {
  return (
    <section className="incidencias">
      <header className="header-incidencias">
        <h1>Incidencias</h1>
        <p>Gestión de incidencias reportadas en equipos y laboratorios.</p>
      </header>

      <section className="resumen-incidencias">
        <article className="card-incidencia">
          <div className="icon-incidencia">
            <AlertTriangle />
          </div>
          <div className="desc-incidencia">
            <h3>Pendientes</h3>
            <h2>12</h2>
          </div>
        </article>

        <article className="card-incidencia">
          <div className="icon-incidencia">
            <Flame />
          </div>
          <div className="desc-incidencia">
            <h3>Alta prioridad</h3>
            <h2>3</h2>
          </div>
        </article>

        <article className="card-incidencia">
          <div className="icon-incidencia">
            <CheckCircle />
          </div>
          <div className="desc-incidencia">
            <h3>Arregladas</h3>
            <h2>8</h2>
          </div>
        </article>
      </section>

      <section className="lista-incidencias">
        <header className="header-lista-incidencias">
          <h2>
            <List /> Listado de incidencias
          </h2>
          <button className="btn-nueva-incidencia">
            <Plus /> Nueva incidencia
          </button>
        </header>

        <div className="filtros-incidencias">
          <div className="busqueda-incidencias">
            <Search />
            <input
              type="text"
              placeholder="Buscar por descripción, equipo o usuario..."
            />
          </div>

          <select>
            <option value="">Todas las prioridades</option>
            <option value="A">Alta</option>
            <option value="M">Media</option>
            <option value="B">Baja</option>
          </select>

          <select>
            <option value="">Todos los estados</option>
            <option value="P">Pendiente</option>
            <option value="A">Arreglada</option>
          </select>
        </div>

        <div className="tabla-incidencias">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Descripción</th>
                <th>Equipo</th>
                <th>Usuario</th>
                <th>Prioridad</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>INC-0158</td>
                <td>El monitor no enciende.</td>
                <td>PC-04</td>
                <td>María Torres</td>
                <td>
                  <span className="prioridad-alta">Alta</span>
                </td>
                <td>30 Nov. 2026 10:24</td>
                <td>
                  <span className="estado-pendiente">Pendiente</span>
                </td>
                <td>
                  <div className="acciones-incidencia">
                    <button className="btn-editar-incidencia">
                      <Pencil />
                    </button>
                    <button className="btn-arreglar-incidencia">
                      <Check />
                    </button>
                  </div>
                </td>
              </tr>

              <tr>
                <td>INC-0157</td>
                <td>Teclado con teclas que no responden.</td>
                <td>PC-07</td>
                <td>Carlos Andrade</td>
                <td>
                  <span className="prioridad-media">Media</span>
                </td>
                <td>29 Nov. 2026 16:10</td>
                <td>
                  <span className="estado-pendiente">Pendiente</span>
                </td>
                <td>
                  <div className="acciones-incidencia">
                    <button className="btn-editar-incidencia">
                      <Pencil />
                    </button>
                    <button className="btn-arreglar-incidencia">
                      <Check />
                    </button>
                  </div>
                </td>
              </tr>

              <tr>
                <td>INC-0156</td>
                <td>Problemas de conexión a la red.</td>
                <td>PC-11</td>
                <td>Andrés Flores</td>
                <td>
                  <span className="prioridad-alta">Alta</span>
                </td>
                <td>29 Nov. 2026 09:35</td>
                <td>
                  <span className="estado-arreglada">Arreglada</span>
                </td>
                <td>
                  <div className="acciones-incidencia">
                    <button className="btn-editar-incidencia">
                      <Pencil />
                    </button>
                    <button className="btn-arreglar-incidencia desactivado">
                      <Check />
                    </button>
                  </div>
                </td>
              </tr>

              <tr>
                <td>INC-0155</td>
                <td>Falla en el mouse (no detecta).</td>
                <td>PC-03</td>
                <td>Laura Méndez</td>
                <td>
                  <span className="prioridad-baja">Baja</span>
                </td>
                <td>28 Nov. 2026 14:20</td>
                <td>
                  <span className="estado-arreglada">Arreglada</span>
                </td>
                <td>
                  <div className="acciones-incidencia">
                    <button className="btn-editar-incidencia">
                      <Pencil />
                    </button>
                    <button className="btn-arreglar-incidencia desactivado">
                      <Check />
                    </button>
                  </div>
                </td>
              </tr>

              <tr>
                <td>INC-0154</td>
                <td>Equipo se reinicia inesperadamente.</td>
                <td>PC-09</td>
                <td>Pedro Jiménez</td>
                <td>
                  <span className="prioridad-media">Media</span>
                </td>
                <td>27 Nov. 2026 11:05</td>
                <td>
                  <span className="estado-pendiente">Pendiente</span>
                </td>
                <td>
                  <div className="acciones-incidencia">
                    <button className="btn-editar-incidencia">
                      <Pencil />
                    </button>
                    <button className="btn-arreglar-incidencia">
                      <Check />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <footer className="footer-incidencias">
          <p>Mostrando 1 a 5 de 12 incidencias</p>

          <div className="paginacion-incidencias">
            <button>
              <ChevronLeft />
            </button>
            <button className="pagina-activa">1</button>
            <button>2</button>
            <button>3</button>
            <button>
              <ChevronRight />
            </button>
          </div>
        </footer>
      </section>
    </section>
  );
}

export default Incidencias;
