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
import { CARPETA_UPLOADS } from '../middlewares/subirFoto.middleware.js';

const app = express();

app.use(cors());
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
app.use('/uploads', express.static(CARPETA_UPLOADS));

app.use('/api/notificaciones', notificacionesRoutes);

// Ruta no encontrada
app.use((req, res) => {
    res.status(404).json({ error: `No existe la ruta ${req.method} ${req.originalUrl}` });
});

// Manejo de errores
app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
    }
    console.error(error);
    res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en puerto ${PORT}`);
});
