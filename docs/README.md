<div align="center">

# Reservas de Laboratorios

Sistema web para reservar laboratorios y equipos de la carrera de Computación — **Universidad Politécnica Salesiana**, Cuenca

Proyecto Integrador · Programación y Plataformas Web

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)

</div>

## Integrantes

- Mateo Miller
- Jonnathan Saavedra
- Nicolás Cedillo

## Entregables

<table>
  <tr>
    <td align="center" width="33%">
      <a href="./docs/informe.pdf">
        <img src="./docs/img/pdf.svg" width="56" alt="PDF"><br>
        <b>Informe</b>
      </a><br>
      <sub><a href="./docs/informe.pdf">Ver PDF</a> · <a href="./docs/informe.docx">Word</a></sub>
    </td>
    <td align="center" width="33%">
      <a href="https://www.figma.com/design/LElwrTSTtiFeu8GUwhEFh5/Untitled?node-id=0-1&t=kZTJD1H56UtfYIh6-1">
        <img src="./docs/img/figma.svg" width="56" alt="Figma"><br>
        <b>Prototipo</b>
      </a><br>
      <sub><a href="https://www.figma.com/design/LElwrTSTtiFeu8GUwhEFh5/Untitled?node-id=0-1&t=kZTJD1H56UtfYIh6-1">Abrir en Figma</a></sub>
    </td>
    <td align="center" width="33%">
      <a href="https://www.youtube.com/watch?v=VIDEO_ID">
        <img src="./docs/img/youtube.svg" width="56" alt="YouTube"><br>
        <b>Video</b>
      </a><br>
      <sub><a href="https://www.youtube.com/watch?v=VIDEO_ID">Ver en YouTube</a></sub>
    </td>
  </tr>
</table>

### Video de presentación

<!-- Reemplaza VIDEO_ID (en este bloque y en la tabla de arriba) por el código del video.
     Ejemplo: en https://www.youtube.com/watch?v=dQw4w9WgXcQ el código es dQw4w9WgXcQ -->
<a href="https://www.youtube.com/watch?v=VIDEO_ID">
  <img src="https://img.youtube.com/vi/VIDEO_ID/maxresdefault.jpg" width="720" alt="Ver el video en YouTube">
</a>

### Prototipo en Figma

<!-- Exporta una pantalla del prototipo en Figma (Export → PNG) y guárdala como docs/prototipo.png -->
<a href="https://www.figma.com/design/LElwrTSTtiFeu8GUwhEFh5/Untitled?node-id=0-1&t=kZTJD1H56UtfYIh6-1">
  <img src="./docs/prototipo.png" width="720" alt="Abrir el prototipo en Figma">
</a>

### Informe

[![Informe PDF](https://img.shields.io/badge/Informe-PDF-E53935?style=for-the-badge)](./docs/informe.pdf)
[![Informe Word](https://img.shields.io/badge/Informe-Word-2B579A?style=for-the-badge)](./docs/informe.docx)

Al abrir el PDF, GitHub lo muestra en el navegador y se puede recorrer página por página.

## Arquitectura (Opción A: backend ligero + SQLite)

- `backend`: API REST en Node.js + Express. Rutas → controladores (validación) → servicios (reglas de negocio y acceso a datos).
- `database`: esquema (`schema.sql`), datos semilla (`seed.sql`), conexión (`connection.js`) y script de reinicio (`reset.js`). La base `app.db` se crea con `npm run db:reset`.
- `frontend`: React + Vite. Las páginas consumen la API solo a través de `src/services`.

---

## Requisitos

- Node.js **22.13 o superior** (usa el módulo `node:sqlite` incluido en Node)
- Git

## Instalación y ejecución

```bash
# 1. Clonar el repositorio
git clone https://github.com/reservas-labs-ups/reservas-laboratorios.git
cd reservas-laboratorios
```

### Backend (terminal 1)

```bash
cd backend
npm install
cp .env.example .env        # En Windows PowerShell: Copy-Item .env.example .env
npm run db:reset            # crea la base y carga los datos semilla
npm run dev
```

La API queda en `http://localhost:3000/api`. `npm run db:reset` deja la base como nueva en cualquier momento (también es necesario después de actualizar el esquema).

### Frontend (terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Abrir `http://localhost:5173`. El backend debe estar encendido antes de iniciar sesión.

## Variables de entorno

`backend/.env`

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `3000` |
| `JWT_SECRET` | Clave para firmar los tokens | `cambia-esta-clave-secreta` |
| `JWT_EXPIRES_IN` | Duración de la sesión | `8h` |
| `DB_PATH` | Archivo de la base, relativo a la carpeta `database/` | `app.db` |
| `CORS_ORIGIN` | Orígenes permitidos, separados por coma | `http://localhost:5173` |

`frontend/.env` (opcional)

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `VITE_API_URL` | URL de la API | `http://localhost:3000/api` |

## Usuarios de prueba

Todos tienen la contraseña **`Admin123`**.

| Rol | Usuario |
|---|---|
| Administrador | `cmendoza`, `erivas` |
| Docente | `rsalazar`, `landrade` |
| Estudiante | `mvillavicencio`, `spesantez`, `dcordero` |

Las fechas del seed se calculan respecto al día en que se ejecuta `db:reset`, así siempre hay reservas pasadas, futuras y bloqueos en las próximas semanas.

## Reglas principales

- Solo se reserva de lunes a viernes, en franjas que el laboratorio atiende y en fechas futuras.
- Docente: solicita el laboratorio completo → queda **Pendiente** hasta que el administrador la aprueba o rechaza con un mensaje.
- Estudiante: reserva un equipo operativo → se **aprueba automáticamente** si hay cupo y no hay un laboratorio completo aprobado en esa franja.
- No se cruzan reservas: un laboratorio completo no se puede pedir si ya hay puestos reservados, y viceversa.
- Al crear un bloqueo, poner un laboratorio en mantenimiento o marcar un equipo como dañado, las reservas futuras afectadas se cancelan y se notifica a sus dueños.
- Las reservas aprobadas pasan a **Finalizada** al terminar su horario; las solicitudes pendientes que no se respondieron pasan a **Rechazada**.

## Endpoints

Todas las rutas, menos el login, requieren el header `Authorization: Bearer <token>`.

| Recurso | Ruta | Quién |
|---|---|---|
| Login / perfil | `POST /api/auth/login`, `GET /api/auth/perfil` | Todos |
| Usuarios | `/api/usuarios` | Admin |
| Laboratorios | `/api/laboratorios` | Ver: todos · Modificar: admin |
| Foto del laboratorio | `POST /api/laboratorios/:id/foto` | Admin |
| Disponibilidad semanal | `GET /api/laboratorios/:id/disponibilidad?semana=YYYY-MM-DD` | Todos |
| Franjas de atención de un laboratorio | `PUT /api/laboratorios/:id/horarios` | Admin |
| Franjas horarias | `/api/horarios` (`?laboratorio=` para filtrar) | Ver: todos · Modificar: admin |
| Equipos | `/api/equipos` | Ver: todos · Modificar: admin |
| Equipos libres | `GET /api/equipos/disponibles?laboratorio=&dia=&horario=` | Todos |
| Bloqueos | `/api/bloqueos` | Ver: todos · Clase fija: docentes · Todo: admin |
| Asignaturas | `GET /api/materias` | Todos |
| Reservas | `/api/reservas` | Cada uno las suyas · Admin todas |
| Cancelar | `PATCH /api/reservas/:id/cancelar` | Dueño o admin |
| Aprobar / rechazar | `PATCH /api/reservas/:id/aprobar`, `/rechazar` (con `mensaje`) | Admin |
| Incidencias | `/api/incidencias` | Reportar: todos · Gestionar: admin |
| Notificaciones | `/api/notificaciones`, `/no-leidas` | Cada uno las suyas |
| Reportes | `/api/reportes/ocupacion?desde=&hasta=`, `/equipos-incidencias` | Admin |

## Pruebas automáticas

```bash
cd backend
npm test      # levanta su propio servidor con una base temporal; no modifica app.db

cd ../frontend
npm test      # utilidades y protección de rutas por rol
npm run lint
```

## Modelo entidad-relación

![](./database/modelo_relacional.png)
