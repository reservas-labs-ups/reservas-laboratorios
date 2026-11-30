PRAGMA foreign_keys = ON;

-- D = disponible, M = en mantenimiento
INSERT INTO LAB_LABORATORIOS (lab_nombre, lab_ubicacion, lab_capacidad, lab_estado, lab_software, lab_foto) VALUES
('Laboratorio de Arquitectura', 'Cornelio Merchan, Lab 4', 30, 'M', 'Emu8086, Wireshark', ''),
('Laboratorio de Desarrollo', 'Cornelio Merchan, Lab 5', 25, 'D', 'Docker, VScode', ''),
('Laboratorio de Bases de Datos', 'Cornelio Merchan, Lab 6', 20, 'D', 'OracleXE, Wireshark', ''),
('Laboratorio de Sistemas Operativos', 'Cornelio Merchan, Lab 7', 25, 'D', 'Ubuntu, VirtualBox', ''),
('Laboratorio de Redes', 'Cornelio Merchan, Lab 8', 10, 'D', 'Cisco Packet Tracer, Putty', '');

-- Franjas de atencio
INSERT INTO LAB_HORARIOS (hor_hora_inicio, hor_hora_final) VALUES
(7, 9),
(9, 11),
(11, 13),
(14, 16),
(16, 18),
(18, 20);

-- Tipo: C = clase fija, M = mantenimiento, F = feriado
INSERT INTO LAB_BLOQUEOS (blo_fecha, blo_tipo, blo_motivo, hor_codigo, lab_codigo) VALUES
('2026-12-25', 'F', 'Navidad', NULL, NULL),
('2026-12-02', 'M', 'Mantenimiento preventivo de equipos', 4, 2),
('2026-12-03', 'C', 'Clase fija de Redes de Computadoras', 1, 5);

INSERT INTO LAB_MATERIAS (mat_nombre) VALUES
('Base de Datos'),
('Programacion Web'),
('Redes'),
('Sistemas Operativos'),
('Programación Orientada a Objetos');

-- A = administrador, D = docente, E = estudiante
INSERT INTO LAB_USUARIOS (usu_cedula, usu_nombre, usu_username, usu_contrasenia, usu_rol) VALUES
('0102030405', 'Carlos Mendoza', 'cmendoza', '$2b$10$4KW5r7vJwJfQWBnck4W/0O1TcsNrCoyo8rw3pjWnBKKwkaHxanRzO', 'A'),
('0103040506', 'Elena Rivas', 'erivas', '$2b$10$4KW5r7vJwJfQWBnck4W/0O1TcsNrCoyo8rw3pjWnBKKwkaHxanRzO', 'A'),
('0104050607', 'Ing. Roberto Salazar', 'rsalazar', '$2b$10$4KW5r7vJwJfQWBnck4W/0O1TcsNrCoyo8rw3pjWnBKKwkaHxanRzO', 'D'),
('0105060708', 'Mgs. Lucia Andrade', 'landrade', '$2b$10$4KW5r7vJwJfQWBnck4W/0O1TcsNrCoyo8rw3pjWnBKKwkaHxanRzO', 'D'),
('0106070809', 'Mateo Villavicencio', 'mvillavicencio', '$2b$10$4KW5r7vJwJfQWBnck4W/0O1TcsNrCoyo8rw3pjWnBKKwkaHxanRzO', 'E'),
('0107080910', 'Sofia Pesantez', 'spesantez', '$2b$10$4KW5r7vJwJfQWBnck4W/0O1TcsNrCoyo8rw3pjWnBKKwkaHxanRzO', 'E'),
('0108091011', 'Diego Cordero', 'dcordero', '$2b$10$4KW5r7vJwJfQWBnck4W/0O1TcsNrCoyo8rw3pjWnBKKwkaHxanRzO', 'E');

-- Estados: O = operativo, D = dañado, R = en reparación
INSERT INTO LAB_EQUIPOS (equ_tipo, equ_estado, lab_codigo) VALUES
('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'R', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1),
('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1),
('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1),
('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1),
('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1),
('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'O', 1), ('PC Dell OptiPlex 7090', 'R', 1),

('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2),
('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2),
('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2),
('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2),
('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2), ('PC HP ProDesk 400 G7', 'O', 2),

('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3),
('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3),
('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3),
('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3), ('PC Lenovo ThinkCentre M70q', 'O', 3),

('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4),
('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4),
('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4),
('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4),
('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4), ('PC Asus ExpertCenter D5', 'O', 4),

('PC Acer Veriton X2680G', 'O', 5), ('PC Acer Veriton X2680G', 'O', 5), ('PC Acer Veriton X2680G', 'O', 5), ('PC Acer Veriton X2680G', 'O', 5), ('PC Acer Veriton X2680G', 'O', 5),
('PC Acer Veriton X2680G', 'O', 5), ('PC Acer Veriton X2680G', 'O', 5), ('PC Acer Veriton X2680G', 'O', 5), ('PC Acer Veriton X2680G', 'O', 5), ('PC Acer Veriton X2680G', 'O', 5);

-- Prioridad: B = baja, M = media, A = alta | Estado: A = arreglada, P = pendiente
INSERT INTO LAB_INCIDENCIAS (inc_descripcion, inc_prioridad, inc_estado, usu_codigo, equ_codigo) VALUES
('El monitor parpadea y pierde senal HDMI', 'M', 'P', 5, 3),
('No enciende la fuente de poder del equipo', 'A', 'P', 3, 7),
('Teclado con teclas danadas, ya reemplazado', 'B', 'A', 6, 1);

-- Estado: N = no leida, L = leida
INSERT INTO LAB_NOTIFICACIONES (not_mensaje, not_estado, usu_codigo) VALUES
('Su reserva para Bases de Datos I ha sido aprobada.', 'N', 3),
('Nueva incidencia de prioridad ALTA reportada en Lab Redes.', 'N', 1),
('Su solicitud de reserva para practica libre fue rechazada por mantenimiento.', 'L', 5),
('Recordatorio: Tiene una reserva programada para manana a las 09:00.', 'N', 6);

-- Estado: P = pendiente, A = aprobada, R = rechazada, C = cancelada, F = finalizada
INSERT INTO LAB_RESERVAS (res_estado, res_cantidad_equipos, res_dia, res_motivo, res_mensaje, hor_codigo, usu_codigo, mat_codigo, lab_codigo, equ_codigo) VALUES
('F', 1, '2026-11-20', 'Practica autonoma proyecto final', NULL, 3, 5, 1, 3, 56),
('R', 25, '2026-11-25', 'Practica de lenguaje ensamblador', 'El laboratorio esta en mantenimiento', 1, 3, 4, 1, NULL),
('A', 20, '2026-11-25', 'Despliegue de contenedores Docker', NULL, 1, 4, 2, 2, NULL),
('A', 18, '2026-11-26', 'Administracion de tablas en OracleXE', NULL, 4, 3, 1, 3, NULL),
('F', 1, '2026-11-27', 'Practica libre de maquinas virtuales', NULL, 2, 5, 4, 4, 76),
('P', 10, '2026-11-28', 'Simulacion de topologias de red', NULL, 3, 4, 3, 5, NULL),
('A', 22, '2026-11-30', 'Evaluacion practica de POO', NULL, 1, 3, 5, 2, NULL),
('A', 1, '2026-12-01', 'Desarrollo de frontend en grupo', NULL, 5, 6, 2, 2, 31),
('C', 15, '2026-12-02', 'Taller de consultas PL/SQL', NULL, 4, 4, 1, 3, NULL),
('A', 1, '2026-12-03', 'Configuracion de routers en Packet Tracer', NULL, 2, 7, 3, 5, 101);