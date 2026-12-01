# Proyecto Interciclo: reservas de Laboratorios

Integrantes:

- Mateo Miller
- Jonnathan Saavedra
- Nicolás Cedillo

Enlace a Figma: [Link](https://www.figma.com/design/LElwrTSTtiFeu8GUwhEFh5/Untitled?node-id=0-1&t=kZTJD1H56UtfYIh6-1)

## Arquitectura

- `backend` cuenta con un backend implementado en Node.js en el que se accede a la Base de Datos construida en SQLite
- `database` carpeta con datos semilla y esquema de creación de la Base de datos. En app.db se tiene todos los registros y también genera la conexión por medio de `connection.js`
- `frontend` construido en React con todas las vistas del proyecto

---

## Requisitos

- Node.js **22.13 o superior** (usa el módulo `node:sqlite` incluido en Node)
- Git

## Ejecutar el backend

```bash
# 1. Clonar el repositorio
git clone https://github.com/reservas-labs-ups/reservas-laboratorios.git
cd reservas-laboratorios/backend

# 2. Instalar dependencias
npm install

# 3. Crear el archivo de configuración
cp .env.example .env        # En Windows PowerShell: Copy-Item .env.example .env

# 4. Crear la base de datos y cargar los datos semilla
npm run db:reset

# 5. Ejecutar
npm run dev
```

La API queda en `http://localhost:3000/api`. `npm run db:reset` se puede volver a ejecutar en cualquier momento para dejar la base como nueva.

## Variables de entorno (`backend/.env`)

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto del servidor | `3000` |
| `JWT_SECRET` | Clave para firmar los tokens | cualquier text |
| `JWT_EXPIRES_IN` | Duración de la sesión | `8h` |
| `DB_PATH` | Archivo de la base, relativo a `database/` | `app.db` |

## Usuarios de prueba

Todos tienen la contraseña **`Admin123`**.

| Rol | Usuario |
|---|---|
| Administrador | `cmendoza`, `erivas` |
| Docente | `rsalazar`, `landrade` |
| Estudiante | `mvillavicencio`, `spesantez`, `dcordero` |

## Endpoints principales

| Recurso | Ruta | Quién |
|---|---|---|
| Login | `POST /api/auth/login` | Todos |
| Perfil | `GET /api/auth/perfil` | Con sesión |
| Laboratorios | `/api/laboratorios` | Ver: todos - Modificar: admin |
| Equipos | `/api/equipos` | Ver: todos - Modificar: admin |
| Horarios | `GET /api/horarios` | Ver: todos (franjas definidas por seed) |
| Bloqueos | `/api/bloqueos` | Ver: todos - Crear clase fija: docentes - Crear/eliminar cualquier bloqueo: admin |
| Asignaturas | `GET /api/materias` | Con sesión |
| Reservas | `/api/reservas` | Cada uno las suyas -Admin todas |
| Aprobar / rechazar | `PATCH /api/reservas/:id/aprobar` - `/rechazar` | Admin |
| Incidencias | `/api/incidencias` | Reportar: todos - Gestionar: admin |
| Avisos | `/api/notificaciones` - `/no-leidas` | Cada uno los suyos |
| Reportes | `/api/reportes/ocupacion` - `/equipos-incidencias` | Admin |

Todas las rutas, menos el login, requieren el header `Authorization: Bearer <token>`.

## Pruebas automáticas

Con el servidor encendido y la base recién creada:

```bash
cd backend
npm run db:reset   # en una terminal, luego: npm run dev
npm test           # en otra terminal
```

Prueban los permisos por rol y las reglas de reservas. Al terminar, ejecuta `npm run db:reset` para restaurar los datos de prueba.
