import { getAllAuthors } from '../services/biblio.service.js';

// un traitement qui retourne du html
export async function authorsList(req, res) {
    const authors = await getAllAuthors();
    const items = authors.map(a => `<li>${a.name}</li>`).join('');
    res.send(`<ol>${items}</ol>`);
}
