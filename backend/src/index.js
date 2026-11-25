import express from 'express';
import cors from 'cors';
import db from '../../database/connection.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('Servidor funcionando');
});


app.get('/api/horarios', (req, res) => {
    const stmt = db.prepare('SELECT * FROM LAB_USUARIOS');
    const horarios = stmt.all();
    res.json(horarios);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor ejecutándose en puerto ${PORT}`);
});