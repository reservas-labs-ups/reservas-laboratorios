import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { HttpError, manejarError } from '../utils/errores.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const CARPETA_UPLOADS = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(CARPETA_UPLOADS, { recursive: true });

const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
    storage: multer.diskStorage({
        destination: CARPETA_UPLOADS,
        filename: (req, archivo, cb) => {
            const extension = path.extname(archivo.originalname).toLowerCase();
            cb(null, `laboratorio-${req.params.id}-${Date.now()}${extension}`);
        },
    }),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, archivo, cb) => {
        if (TIPOS_PERMITIDOS.includes(archivo.mimetype)) {
            return cb(null, true);
        }
        cb(new HttpError(400, 'La foto debe ser JPG, PNG o WEBP'));
    },
});

function subirFoto(req, res, next) {
    upload.single('foto')(req, res, (error) => {
        if (error) {
            const mensaje = error.code === 'LIMIT_FILE_SIZE' ? 'La foto no puede pesar más de 2 MB' : error.message;
            return manejarError(res, error instanceof HttpError ? error : new HttpError(400, mensaje));
        }
        if (!req.file) {
            return manejarError(res, new HttpError(400, 'Debe enviar una imagen en el campo foto'));
        }
        next();
    });
}

function rutaPublicaFoto(nombreArchivo) {
    return `/uploads/${nombreArchivo}`;
}

function borrarFoto(rutaPublica) {
    if (!rutaPublica?.startsWith('/uploads/')) return;
    fs.rmSync(path.join(CARPETA_UPLOADS, path.basename(rutaPublica)), { force: true });
}

export { subirFoto, rutaPublicaFoto, borrarFoto, CARPETA_UPLOADS };
