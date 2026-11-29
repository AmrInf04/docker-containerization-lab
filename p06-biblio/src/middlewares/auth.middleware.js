import jwt from 'jsonwebtoken';
import HttpError from '../utils/HttpError.js';

// Protège une route : exige l'en-tête  Authorization: Bearer <token>
export function authenticate(req, _res, next) {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) {
        throw new HttpError(401, 'Token manquant (Authorization: Bearer <token>)');
    }
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        throw new HttpError(401, 'Token invalide ou expiré');
    }
    next();
}

// Optionnel : restreindre une route à un rôle  -> router.delete('/:id', authenticate, requireRole('admin'), ...)
export const requireRole = (role) => (req, _res, next) => {
    if (req.user?.role !== role) throw new HttpError(403, 'Accès interdit');
    next();
};
