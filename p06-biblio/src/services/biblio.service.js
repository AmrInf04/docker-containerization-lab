import authorRepository from '../repositories/author.repository.js';

export const getAllAuthors = () => authorRepository.selectAll();
export const getAuthorById = (id) => authorRepository.selectById(id);
export const addAuthor = (data) => authorRepository.insert(data);
export const modifyAuthor = (id, data) => authorRepository.update(id, data);
export const removeAuthor = (id) => authorRepository.remove(id);
