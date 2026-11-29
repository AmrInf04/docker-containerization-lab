import mongoose from 'mongoose';
import HttpError from '../utils/HttpError.js';
import { definitions } from '../xml/modelLoader.js';

const isObject = (b) => b !== null && typeof b === 'object' && !Array.isArray(b);

// Validation côté serveur, générée à partir de xml/biblio.model.xml
// (même contrôle pour le JSON et le XML reçus)
export const validateBody = (collection) => (req, _res, next) => {
    const b = req.body;
    if (!isObject(b)) throw new HttpError(400, 'Corps de requête manquant ou invalide');

    const clean = {};
    const errors = [];
    for (const f of definitions.collections[collection]) {
        const raw = b[f.name];
        if (raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '')) {
            if (f.required) errors.push(`${f.name} : obligatoire`);
            continue;
        }
        if (f.type === 'string') {
            const v = typeof raw === 'string' ? raw.trim() : null;
            if (v === null) errors.push(`${f.name} : texte attendu`);
            else if (f.minLength !== undefined && v.length < f.minLength) errors.push(`${f.name} : ${f.minLength} caractères minimum`);
            else if (f.maxLength !== undefined && v.length > f.maxLength) errors.push(`${f.name} : ${f.maxLength} caractères maximum`);
            else clean[f.name] = v;
        } else if (f.type === 'number') {
            const v = Number(raw);
            if (!Number.isFinite(v)) errors.push(`${f.name} : nombre attendu`);
            else if (f.integer && !Number.isInteger(v)) errors.push(`${f.name} : entier attendu`);
            else if (f.min !== undefined && v < f.min) errors.push(`${f.name} : minimum ${f.min}`);
            else if (f.max !== undefined && v > f.max) errors.push(`${f.name} : maximum ${f.max}`);
            else clean[f.name] = v;
        } else if (f.type === 'boolean') {
            if (raw === true || raw === 'true') clean[f.name] = true;
            else if (raw === false || raw === 'false') clean[f.name] = false;
            else errors.push(`${f.name} : true ou false attendu`);
        } else if (f.type === 'date') {
            const v = new Date(raw);
            if (Number.isNaN(v.getTime())) errors.push(`${f.name} : date invalide`);
            else clean[f.name] = v;
        }
    }
    if (errors.length) throw new HttpError(400, `Données invalides -> ${errors.join(' ; ')}`);

    req.body = clean; // uniquement les champs déclarés dans le XML
    next();
};

export const validateAuthor = validateBody('Author');

export function validateCredentials(req, _res, next) {
    const b = req.body;
    if (!isObject(b)) throw new HttpError(400, 'Corps de requête manquant ou invalide');

    const errors = [];
    if (typeof b.username !== 'string' || b.username.trim().length < 3 || b.username.trim().length > 30) {
        errors.push('username : texte de 3 à 30 caractères');
    }
    if (typeof b.password !== 'string' || b.password.length < 6) {
        errors.push('password : 6 caractères minimum');
    }
    if (errors.length) throw new HttpError(400, `Données invalides -> ${errors.join(' ; ')}`);

    req.body = { username: b.username.trim(), password: b.password };
    next();
}

export function validateId(req, _res, next) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new HttpError(400, `Identifiant invalide : ${req.params.id}`);
    }
    next();
}
