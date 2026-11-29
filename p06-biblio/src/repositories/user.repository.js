import User from '../models/User.js';

export const findByUsername = (username) => User.findOne({ username });
export const insert = (data) => User.create(data);

export default { findByUsername, insert };
