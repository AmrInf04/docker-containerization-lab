import {
    getAllAuthors, getAuthorById, addAuthor, modifyAuthor, removeAuthor
} from '../services/biblio.service.js';
import HttpError from '../utils/HttpError.js';

// End-Points REST. Express 5 gère seul les erreurs des fonctions async (pas de try/catch nécessaire).

export async function authors(req, res) {
    res.sendData(200, await getAllAuthors(), 'authors', 'author');
}

export async function authorById(req, res) {
    const author = await getAuthorById(req.params.id);
    if (!author) throw new HttpError(404, `Pas d'auteur avec l'id ${req.params.id}`);
    res.sendData(200, author, 'author');
}

export async function createAuthor(req, res) {
    res.sendData(201, await addAuthor(req.body), 'author');
}

export async function updateAuthor(req, res) {
    const author = await modifyAuthor(req.params.id, req.body);
    if (!author) throw new HttpError(404, `Pas d'auteur avec l'id ${req.params.id}`);
    res.sendData(200, author, 'author');
}

export async function deleteAuthor(req, res) {
    const author = await removeAuthor(req.params.id);
    if (!author) throw new HttpError(404, `Pas d'auteur avec l'id ${req.params.id}`);
    res.status(204).end();
}
