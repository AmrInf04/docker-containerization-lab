import Author from '../models/Author.js';

// Ensemble des accès à la base MongoDB pour les auteurs
export const selectAll = () => Author.find();
export const selectById = (id) => Author.findById(id);
export const insert = (data) => Author.create(data);
export const update = (id, data) =>
    Author.findByIdAndUpdate(id, data, { new: true, runValidators: true });
export const remove = (id) => Author.findByIdAndDelete(id);

export default { selectAll, selectById, insert, update, remove };
