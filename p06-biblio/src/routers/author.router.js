import { Router } from 'express';
import {
    authors, authorById, createAuthor, updateAuthor, deleteAuthor
} from '../controllers/author.rest.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validateAuthor, validateId } from '../middlewares/validate.middleware.js';

const router = Router();

// Lecture : publique
router.get('/', authors);
router.get('/:id', validateId, authorById); // id est déclarée comme path variable

// Écriture : protégée par JWT, puis validée, puis traitée
router.post('/', authenticate, validateAuthor, createAuthor);
router.put('/:id', authenticate, validateId, validateAuthor, updateAuthor);
router.delete('/:id', authenticate, validateId, deleteAuthor);

export default router;
