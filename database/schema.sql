PRAGMA foreign_keys = ON;

-- Estado: D = disponible, M = en mantenimiento
CREATE TABLE IF NOT EXISTS LAB_LABORATORIOS (
    lab_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    lab_nombre TEXT NOT NULL,
    lab_ubicacion TEXT NOT NULL,
    lab_capacidad INTEGER NOT NULL,
    lab_estado TEXT NOT NULL,
    lab_software TEXT NOT NULL,
    lab_foto TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS LAB_HORARIOS (
    hor_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    hor_hora_inicio INTEGER NOT NULL,
    hor_hora_final INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS LAB_MATERIAS (
    mat_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    mat_nombre TEXT NOT NULL
);

-- Rol: A = administrador, D = docente, E = estudiante
CREATE TABLE IF NOT EXISTS LAB_USUARIOS (
    usu_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    usu_cedula TEXT NOT NULL,
    usu_nombre TEXT NOT NULL,
    usu_username TEXT NOT NULL,
    usu_contrasenia TEXT NOT NULL,
    usu_rol TEXT NOT NULL
);

-- Estado: O = operativo, D = dañado, R = en reparación
CREATE TABLE IF NOT EXISTS LAB_EQUIPOS (
    equ_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    equ_tipo TEXT NOT NULL,
    equ_estado TEXT NOT NULL,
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
    blo_tipo TEXT NOT NULL,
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

-- Prioridad: B = baja, M = media, A = alta | Estado: P = pendiente, A = arreglada
CREATE TABLE IF NOT EXISTS LAB_INCIDENCIAS (
    inc_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    inc_descripcion TEXT NOT NULL,
    inc_prioridad TEXT NOT NULL,
    inc_estado TEXT NOT NULL,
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
    not_estado TEXT NOT NULL,
    not_fecha TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    usu_codigo INTEGER NOT NULL,
    CONSTRAINT LAB_NOTIFICACIONES_LAB_USUARIOS_FK
        FOREIGN KEY (usu_codigo)
        REFERENCES LAB_USUARIOS (usu_codigo)
        ON DELETE NO ACTION
        ON UPDATE NO ACTION
);

-- Estado: P = pendiente, A = aprobada, R = rechazada, C = cancelada, F = finalizada
CREATE TABLE IF NOT EXISTS LAB_RESERVAS (
    res_codigo INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    res_estado TEXT NOT NULL,
    res_cantidad_equipos INTEGER NOT NULL,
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