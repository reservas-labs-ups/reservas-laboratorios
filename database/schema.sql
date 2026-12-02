PRAGMA foreign_keys = ON;

-- Estado: D = disponible, M = en mantenimiento
CREATE TABLE IF NOT EXISTS LAB_LABORATORIOS (
    lab_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    lab_nombre TEXT NOT NULL,
    lab_ubicacion TEXT NOT NULL,
    lab_capacidad INTEGER NOT NULL CHECK (lab_capacidad > 0),
    lab_estado TEXT NOT NULL DEFAULT 'D' CHECK (lab_estado IN ('D', 'M')),
    lab_software TEXT NOT NULL,
    lab_foto TEXT
);

CREATE TABLE IF NOT EXISTS LAB_HORARIOS (
    hor_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    hor_hora_inicio INTEGER NOT NULL CHECK (hor_hora_inicio BETWEEN 0 AND 23),
    hor_hora_final INTEGER NOT NULL CHECK (hor_hora_final BETWEEN 1 AND 24),
    CHECK (hor_hora_inicio < hor_hora_final)
);

CREATE TABLE IF NOT EXISTS LAB_ATENCION (
    lab_codigo INTEGER NOT NULL,
    hor_codigo INTEGER NOT NULL,
    PRIMARY KEY (lab_codigo, hor_codigo),
    CONSTRAINT LAB_ATENCION_LAB_LABORATORIOS_FK
        FOREIGN KEY (lab_codigo)
        REFERENCES LAB_LABORATORIOS (lab_codigo)
        ON DELETE CASCADE,
    CONSTRAINT LAB_ATENCION_LAB_HORARIOS_FK
        FOREIGN KEY (hor_codigo)
        REFERENCES LAB_HORARIOS (hor_codigo)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS LAB_MATERIAS (
    mat_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    mat_nombre TEXT NOT NULL UNIQUE
);

-- Rol: A = administrador, D = docente, E = estudiante
CREATE TABLE IF NOT EXISTS LAB_USUARIOS (
    usu_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    usu_cedula TEXT NOT NULL UNIQUE,
    usu_nombre TEXT NOT NULL,
    usu_username TEXT NOT NULL UNIQUE,
    usu_contrasenia TEXT NOT NULL,
    usu_rol TEXT NOT NULL CHECK (usu_rol IN ('A', 'D', 'E'))
);

-- Estado: O = operativo, D = dañado, R = en reparación
CREATE TABLE IF NOT EXISTS LAB_EQUIPOS (
    equ_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    equ_inventario TEXT NOT NULL UNIQUE,
    equ_tipo TEXT NOT NULL,
    equ_estado TEXT NOT NULL DEFAULT 'O' CHECK (equ_estado IN ('O', 'D', 'R')),
    lab_codigo INTEGER NOT NULL,
    CONSTRAINT LAB_EQUIPOS_LAB_LABORATORIOS_FK
        FOREIGN KEY (lab_codigo)
        REFERENCES LAB_LABORATORIOS (lab_codigo)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION
);

-- Tipo: C = clase fija, M = mantenimiento, F = feriado
CREATE TABLE IF NOT EXISTS LAB_BLOQUEOS (
    blo_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    blo_fecha TEXT NOT NULL,
    blo_tipo TEXT NOT NULL CHECK (blo_tipo IN ('C', 'M', 'F')),
    blo_motivo TEXT NOT NULL,
    hor_codigo INTEGER,
    lab_codigo INTEGER,
    CONSTRAINT LAB_BLOQUEOS_LAB_HORARIOS_FK
        FOREIGN KEY (hor_codigo)
        REFERENCES LAB_HORARIOS (hor_codigo)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION,
    CONSTRAINT LAB_BLOQUEOS_LAB_LABORATORIOS_FK
        FOREIGN KEY (lab_codigo)
        REFERENCES LAB_LABORATORIOS (lab_codigo)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION
);

-- Prioridad: B = baja, M = media, A = alta | Estado: P = pendiente, R = en revisión, A = arreglada
CREATE TABLE IF NOT EXISTS LAB_INCIDENCIAS (
    inc_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    inc_descripcion TEXT NOT NULL,
    inc_prioridad TEXT NOT NULL CHECK (inc_prioridad IN ('B', 'M', 'A')),
    inc_estado TEXT NOT NULL DEFAULT 'P' CHECK (inc_estado IN ('P', 'R', 'A')),
    inc_fecha TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    usu_codigo INTEGER NOT NULL,
    equ_codigo INTEGER NOT NULL,
    CONSTRAINT LAB_INCIDENCIAS_LAB_EQUIPOS_FK
        FOREIGN KEY (equ_codigo)
        REFERENCES LAB_EQUIPOS (equ_codigo)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION,
    CONSTRAINT LAB_INCIDENCIAS_LAB_USUARIOS_FK
        FOREIGN KEY (usu_codigo)
        REFERENCES LAB_USUARIOS (usu_codigo)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION
);

-- Estado: N = no leída, L = leída
CREATE TABLE IF NOT EXISTS LAB_NOTIFICACIONES (
    not_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    not_mensaje TEXT NOT NULL,
    not_estado TEXT NOT NULL DEFAULT 'N' CHECK (not_estado IN ('N', 'L')),
    not_fecha TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    usu_codigo INTEGER NOT NULL,
    CONSTRAINT LAB_NOTIFICACIONES_LAB_USUARIOS_FK
        FOREIGN KEY (usu_codigo)
        REFERENCES LAB_USUARIOS (usu_codigo)
        ON DELETE CASCADE
);

-- Estado: P = pendiente, A = aprobada, R = rechazada, C = cancelada, F = finalizada
CREATE TABLE IF NOT EXISTS LAB_RESERVAS (
    res_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    res_estado TEXT NOT NULL CHECK (res_estado IN ('P', 'A', 'R', 'C', 'F')),
    res_cantidad_equipos INTEGER NOT NULL CHECK (res_cantidad_equipos > 0),
    res_dia TEXT NOT NULL,
    res_motivo TEXT NOT NULL,
    res_mensaje TEXT,
    hor_codigo INTEGER NOT NULL,
    usu_codigo INTEGER NOT NULL,
    mat_codigo INTEGER NOT NULL,
    lab_codigo INTEGER NOT NULL,
    equ_codigo INTEGER,
    CONSTRAINT LAB_RESERVAS_LAB_HORARIOS_FK
        FOREIGN KEY (hor_codigo)
        REFERENCES LAB_HORARIOS (hor_codigo)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION,
    CONSTRAINT LAB_RESERVAS_LAB_LABORATORIOS_FK
        FOREIGN KEY (lab_codigo)
        REFERENCES LAB_LABORATORIOS (lab_codigo)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION,
    CONSTRAINT LAB_RESERVAS_LAB_MATERIAS_FK
        FOREIGN KEY (mat_codigo)
        REFERENCES LAB_MATERIAS (mat_codigo)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION,
    CONSTRAINT LAB_RESERVAS_LAB_USUARIOS_FK
        FOREIGN KEY (usu_codigo)
        REFERENCES LAB_USUARIOS (usu_codigo)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION,
    CONSTRAINT LAB_RESERVAS_LAB_EQUIPOS_FK
        FOREIGN KEY (equ_codigo)
        REFERENCES LAB_EQUIPOS (equ_codigo)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION
);

CREATE INDEX IF NOT EXISTS IDX_RESERVAS_FRANJA ON LAB_RESERVAS (res_dia, hor_codigo, lab_codigo);

CREATE UNIQUE INDEX IF NOT EXISTS UX_RESERVAS_EQUIPO_ACTIVO
    ON LAB_RESERVAS (res_dia, hor_codigo, equ_codigo)
    WHERE equ_codigo IS NOT NULL AND res_estado IN ('P', 'A');
