import { Router } from 'express';
import { register, login } from '../controllers/auth.controller.js';
import { validateCredentials } from '../middlewares/validate.middleware.js';

const router = Router();

router.post('/register', validateCredentials, register);
router.post('/login', validateCredentials, login);

export default router;
