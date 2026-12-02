import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import usuariosRoutes from '../routes/usuarios.routes.js';
import authRoutes from '../routes/auth.routes.js';
import reservasRoutes from '../routes/reservas.routes.js';

import laboratoriosRoutes from '../routes/laboratorios.routes.js';
import equiposRoutes from '../routes/equipos.routes.js';
import horariosRoutes from '../routes/horarios.routes.js';
import bloqueosRoutes from '../routes/bloqueos.routes.js';
import notificacionesRoutes from '../routes/notificaciones.routes.js';
import incidenciasRoutes from '../routes/incidencias.routes.js';
import reportesRoutes from '../routes/reportes.routes.js';
import materiasRoutes from '../routes/materias.routes.js';
import { finalizarVencidas } from '../services/reservas.service.js';
import { CARPETA_UPLOADS } from '../middlewares/subirFoto.middleware.js';
import { rutaNoEncontrada, manejadorErrores } from '../middlewares/errores.middleware.js';

const app = express();

try {
    finalizarVencidas();
} catch (error) {
    console.error('No se pudieron finalizar las reservas vencidas al iniciar:', error);
}
const temporizadorReservas = setInterval(() => {
    try {
        finalizarVencidas();
    } catch (error) {
        console.error('No se pudieron finalizar las reservas vencidas:', error);
    }
}, 15_000);
temporizadorReservas.unref();

const origenesPermitidos = (process.env.CORS_ORIGIN ?? 'http://localhost:5173,http://127.0.0.1:5173').split(',').map((origen) => origen.trim());

app.use(cors({ origin: origenesPermitidos }));
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Servidor funcionando');
});

app.use('/api/usuarios', usuariosRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/reservas', reservasRoutes);

app.use('/api/laboratorios', laboratoriosRoutes);
app.use('/api/equipos', equiposRoutes);
app.use('/api/horarios', horariosRoutes);
app.use('/api/bloqueos', bloqueosRoutes);
app.use('/api/incidencias', incidenciasRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/materias', materiasRoutes);
app.use('/uploads', express.static(CARPETA_UPLOADS));

app.use('/api/notificaciones', notificacionesRoutes);

app.use(rutaNoEncontrada);

app.use(manejadorErrores);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en puerto ${PORT}`);
});
