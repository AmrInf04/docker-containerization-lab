import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import userRepository from '../repositories/user.repository.js';
import HttpError from '../utils/HttpError.js';

export async function register(username, password) {
    if (await userRepository.findByUsername(username)) {
        throw new HttpError(409, `Le nom d'utilisateur "${username}" existe déjà`);
    }
    const hash = await bcrypt.hash(password, 10);
    return userRepository.insert({ username, password: hash });
}

export async function login(username, password) {
    const user = await userRepository.findByUsername(username);
    // même message dans les deux cas : on ne révèle pas si le compte existe
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new HttpError(401, 'Identifiants incorrects');
    }
    const token = jwt.sign(
        { sub: user.id, username: user.username, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN ?? '1h' }
    );
    return { token, tokenType: 'Bearer' };
}
