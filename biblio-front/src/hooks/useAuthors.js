import { useCallback, useEffect, useState } from 'react';
import { getAuthors, saveAuthor, deleteAuthor } from '../api';

export function useAuthors(token) {
  const [authors, setAuthors] = useState([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setAuthors(await getAuthors());
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // save laisse l'erreur remonter : le formulaire l'affiche lui-même
  const save = async (author) => {
    await saveAuthor(author, token);
    await load();
  };

  const remove = async (id) => {
    try {
      await deleteAuthor(id, token);
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  return { authors, error, save, remove };
}
