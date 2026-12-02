# Proyecto Interciclo: Reservas de Laboratorios

Integrantes:

- Mateo Miller
- Jonnathan Saavedra
- Nicolás Cedillo

Enlace a Figma: [Prototipo](https://www.figma.com/design/LElwrTSTtiFeu8GUwhEFh5/Untitled?node-id=0-1&t=kZTJD1H56UtfYIh6-1)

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

```mermaid
erDiagram
    LAB_LABORATORIOS ||--o{ LAB_EQUIPOS : tiene
    LAB_LABORATORIOS ||--o{ LAB_ATENCION : atiende
    LAB_HORARIOS ||--o{ LAB_ATENCION : define
    LAB_LABORATORIOS ||--o{ LAB_BLOQUEOS : bloquea
    LAB_HORARIOS ||--o{ LAB_BLOQUEOS : bloquea
    LAB_LABORATORIOS ||--o{ LAB_RESERVAS : recibe
    LAB_HORARIOS ||--o{ LAB_RESERVAS : ocupa
    LAB_USUARIOS ||--o{ LAB_RESERVAS : solicita
    LAB_MATERIAS ||--o{ LAB_RESERVAS : para
    LAB_EQUIPOS |o--o{ LAB_RESERVAS : puesto
    LAB_USUARIOS ||--o{ LAB_INCIDENCIAS : reporta
    LAB_EQUIPOS ||--o{ LAB_INCIDENCIAS : sobre
    LAB_USUARIOS ||--o{ LAB_NOTIFICACIONES : recibe

    LAB_LABORATORIOS {
        int lab_codigo PK
        text lab_nombre
        text lab_ubicacion
        int lab_capacidad
        text lab_estado "D | M"
        text lab_software
        text lab_foto
    }
    LAB_HORARIOS {
        int hor_codigo PK
        int hor_hora_inicio
        int hor_hora_final
    }
    LAB_ATENCION {
        int lab_codigo PK, FK
        int hor_codigo PK, FK
    }
    LAB_MATERIAS {
        int mat_codigo PK
        text mat_nombre
    }
    LAB_USUARIOS {
        int usu_codigo PK
        text usu_cedula UK
        text usu_nombre
        text usu_username UK
        text usu_contrasenia "hash bcrypt"
        text usu_rol "A | D | E"
    }
    LAB_EQUIPOS {
        int equ_codigo PK
        text equ_inventario UK
        text equ_tipo
        text equ_estado "O | D | R"
        int lab_codigo FK
    }
    LAB_BLOQUEOS {
        int blo_codigo PK
        text blo_fecha
        text blo_tipo "C | M | F"
        text blo_motivo
        int hor_codigo FK "NULL = todo el día"
        int lab_codigo FK "NULL = todos"
    }
    LAB_RESERVAS {
        int res_codigo PK
        text res_estado "P | A | R | C | F"
        int res_cantidad_equipos
        text res_dia
        text res_motivo
        text res_mensaje
        int hor_codigo FK
        int usu_codigo FK
        int mat_codigo FK
        int lab_codigo FK
        int equ_codigo FK "NULL = laboratorio completo"
    }
    LAB_INCIDENCIAS {
        int inc_codigo PK
        text inc_descripcion
        text inc_prioridad "B | M | A"
        text inc_estado "P | R | A"
        text inc_fecha
        int usu_codigo FK
        int equ_codigo FK
    }
    LAB_NOTIFICACIONES {
        int not_codigo PK
        text not_mensaje
        text not_estado "N | L"
        text not_fecha
        int usu_codigo FK
    }
```
