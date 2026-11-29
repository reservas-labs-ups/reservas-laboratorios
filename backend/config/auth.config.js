import 'dotenv/config';

const JWT_SECRET = process.env.JWT_SECRET || 'clave-solo-para-desarrollo-cambiar-en-env';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';

if (!process.env.JWT_SECRET) {
    console.warn('JWT_SECRET no está definido en backend/.env; se usa una clave de desarrollo.');
}

export { JWT_SECRET, JWT_EXPIRES_IN };
