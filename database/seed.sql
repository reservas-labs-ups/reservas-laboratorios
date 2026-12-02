PRAGMA foreign_keys = ON;

INSERT INTO LAB_LABORATORIOS (lab_nombre, lab_ubicacion, lab_capacidad, lab_estado, lab_software) VALUES
('Laboratorio de Arquitectura', 'Cornelio Merchan, Lab 4', 30, 'M', 'Emu8086, Wireshark'),
('Laboratorio de Desarrollo', 'Cornelio Merchan, Lab 5', 25, 'D', 'Docker, VScode'),
('Laboratorio de Bases de Datos', 'Cornelio Merchan, Lab 6', 20, 'D', 'OracleXE, Wireshark'),
('Laboratorio de Sistemas Operativos', 'Cornelio Merchan, Lab 7', 25, 'D', 'Ubuntu, VirtualBox'),
('Laboratorio de Redes', 'Cornelio Merchan, Lab 8', 10, 'D', 'Cisco Packet Tracer, Putty');

INSERT INTO LAB_HORARIOS (hor_hora_inicio, hor_hora_final) VALUES
(7, 9),
(9, 11),
(11, 13),
(14, 16),
(16, 18),
(18, 20);

INSERT INTO LAB_ATENCION (lab_codigo, hor_codigo)
SELECT l.lab_codigo, h.hor_codigo
FROM LAB_LABORATORIOS l
CROSS JOIN LAB_HORARIOS h
WHERE NOT (l.lab_codigo = 5 AND h.hor_codigo = 6);

INSERT INTO LAB_MATERIAS (mat_nombre) VALUES
('Base de Datos'),
('Programacion Web'),
('Redes'),
('Sistemas Operativos'),
('Programación Orientada a Objetos');

INSERT INTO LAB_USUARIOS (usu_cedula, usu_nombre, usu_username, usu_contrasenia, usu_rol) VALUES
('0102030405', 'Carlos Mendoza', 'cmendoza', '$2b$10$4KW5r7vJwJfQWBnck4W/0O1TcsNrCoyo8rw3pjWnBKKwkaHxanRzO', 'A'),
('0103040506', 'Elena Rivas', 'erivas', '$2b$10$4KW5r7vJwJfQWBnck4W/0O1TcsNrCoyo8rw3pjWnBKKwkaHxanRzO', 'A'),
('0104050607', 'Ing. Roberto Salazar', 'rsalazar', '$2b$10$4KW5r7vJwJfQWBnck4W/0O1TcsNrCoyo8rw3pjWnBKKwkaHxanRzO', 'D'),
('0105060708', 'Mgs. Lucia Andrade', 'landrade', '$2b$10$4KW5r7vJwJfQWBnck4W/0O1TcsNrCoyo8rw3pjWnBKKwkaHxanRzO', 'D'),
('0106070809', 'Mateo Villavicencio', 'mvillavicencio', '$2b$10$4KW5r7vJwJfQWBnck4W/0O1TcsNrCoyo8rw3pjWnBKKwkaHxanRzO', 'E'),
('0107080910', 'Sofia Pesantez', 'spesantez', '$2b$10$4KW5r7vJwJfQWBnck4W/0O1TcsNrCoyo8rw3pjWnBKKwkaHxanRzO', 'E'),
('0108091011', 'Diego Cordero', 'dcordero', '$2b$10$4KW5r7vJwJfQWBnck4W/0O1TcsNrCoyo8rw3pjWnBKKwkaHxanRzO', 'E');

WITH RECURSIVE
    numeros (n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM numeros WHERE n < 30),
    modelos (lab_codigo, tipo, cantidad) AS (
        VALUES
            (1, 'PC Dell OptiPlex 7090', 30),
            (2, 'PC HP ProDesk 400 G7', 25),
            (3, 'PC Lenovo ThinkCentre M70q', 20),
            (4, 'PC Asus ExpertCenter D5', 25),
            (5, 'PC Acer Veriton X2680G', 10)
    )
INSERT INTO LAB_EQUIPOS (equ_inventario, equ_tipo, equ_estado, lab_codigo)
SELECT printf('LAB%d-PC%02d', m.lab_codigo, n.n), m.tipo, 'O', m.lab_codigo
FROM modelos m
JOIN numeros n ON n.n <= m.cantidad
ORDER BY m.lab_codigo, n.n;

UPDATE LAB_EQUIPOS SET equ_estado = 'R' WHERE equ_codigo IN (3, 30);
UPDATE LAB_EQUIPOS SET equ_estado = 'D' WHERE equ_codigo = 60;

INSERT INTO LAB_BLOQUEOS (blo_fecha, blo_tipo, blo_motivo, hor_codigo, lab_codigo) VALUES
(date('now', 'localtime', 'weekday 1', '+2 days'), 'F', 'Feriado institucional', NULL, NULL),
(date('now', 'localtime', 'weekday 1', '+1 day'), 'M', 'Mantenimiento preventivo de equipos', 4, 2),
(date('now', 'localtime', 'weekday 1', '+3 days'), 'C', 'Clase fija de Redes de Computadoras', 1, 5);

INSERT INTO LAB_INCIDENCIAS (inc_descripcion, inc_prioridad, inc_estado, inc_fecha, usu_codigo, equ_codigo) VALUES
('El monitor parpadea y pierde senal HDMI', 'M', 'R', datetime('now', 'localtime', '-12 days'), 5, 3),
('No enciende la fuente de poder del equipo', 'A', 'P', datetime('now', 'localtime', '-6 days'), 3, 7),
('Teclado con teclas danadas, ya reemplazado', 'B', 'A', datetime('now', 'localtime', '-20 days'), 6, 1),
('El monitor vuelve a quedarse en negro', 'A', 'P', datetime('now', 'localtime', '-2 days'), 7, 3),
('Pantalla rota por golpe', 'A', 'P', datetime('now', 'localtime', '-1 days'), 6, 60),
('Mouse sin respuesta', 'B', 'A', datetime('now', 'localtime', '-15 days'), 5, 60);

INSERT INTO LAB_NOTIFICACIONES (not_mensaje, not_estado, usu_codigo) VALUES
('Su reserva para Bases de Datos ha sido aprobada.', 'N', 3),
('Nueva incidencia de prioridad ALTA reportada en Laboratorio de Bases de Datos.', 'N', 1),
('Su solicitud de reserva fue rechazada por mantenimiento.', 'L', 3),
('Recordatorio: tiene una reserva programada esta semana.', 'N', 6);

INSERT INTO LAB_RESERVAS (res_estado, res_cantidad_equipos, res_dia, res_motivo, res_mensaje, hor_codigo, usu_codigo, mat_codigo, lab_codigo, equ_codigo) VALUES
('A', 1, date('now', 'localtime', 'weekday 1', '-14 days'), 'Practica autonoma proyecto final', NULL, 3, 5, 1, 3, 56),
('R', 25, date('now', 'localtime', 'weekday 1', '-13 days'), 'Practica de lenguaje ensamblador', 'El laboratorio esta en mantenimiento', 1, 3, 4, 1, NULL),
('F', 20, date('now', 'localtime', 'weekday 1', '-13 days'), 'Despliegue de contenedores Docker', NULL, 1, 4, 2, 2, NULL),
('F', 18, date('now', 'localtime', 'weekday 1', '-12 days'), 'Administracion de tablas en OracleXE', NULL, 4, 3, 1, 3, NULL),
('F', 1, date('now', 'localtime', 'weekday 1', '-11 days'), 'Practica libre de maquinas virtuales', NULL, 2, 5, 4, 4, 76),
('P', 10, date('now', 'localtime', 'weekday 1', '+7 days'), 'Simulacion de topologias de red', NULL, 3, 4, 3, 5, NULL),
('A', 22, date('now', 'localtime', 'weekday 1', '+7 days'), 'Evaluacion practica de POO', NULL, 1, 3, 5, 2, NULL),
('A', 1, date('now', 'localtime', 'weekday 1', '+8 days'), 'Desarrollo de frontend en grupo', NULL, 5, 6, 2, 2, 31),
('C', 15, date('now', 'localtime', 'weekday 1', '+10 days'), 'Taller de consultas PL/SQL', NULL, 4, 4, 1, 3, NULL),
('A', 1, date('now', 'localtime', 'weekday 1', '+11 days'), 'Configuracion de routers en Packet Tracer', NULL, 2, 7, 3, 5, 101);
