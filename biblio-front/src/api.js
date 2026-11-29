const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/biblio/api';

async function request(path, { method = 'GET', body, token } = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });

  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.message ?? 'Erreur serveur');
  return data;
}

export const register = (credentials) => request('/auth/register', { method: 'POST', body: credentials });
export const login = (credentials) => request('/auth/login', { method: 'POST', body: credentials });

export const getAuthors = () => request('/authors');
export const deleteAuthor = (id, token) => request(`/authors/${id}`, { method: 'DELETE', token });
export const saveAuthor = ({ id, name, yearBorn }, token) =>
  id
    ? request(`/authors/${id}`, { method: 'PUT', body: { name, yearBorn }, token })
    : request('/authors', { method: 'POST', body: { name, yearBorn }, token });
