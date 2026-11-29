import * as authService from '../services/auth.service.js';

export async function register(req, res) {
    const user = await authService.register(req.body.username, req.body.password);
    res.sendData(201, user, 'user');
}

export async function login(req, res) {
    const result = await authService.login(req.body.username, req.body.password);
    res.sendData(200, result, 'auth');
}
