import { useState } from 'react';
import Field from './Field';
import { validateAuthor } from '../validation';

const EMPTY = { name: '', yearBorn: '' };

export default function AuthorForm({ author, onSubmit, onCancel }) {
  const [form, setForm] = useState(author ?? EMPTY);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateAuthor(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    try {
      await onSubmit({ ...form, yearBorn: Number(form.yearBorn) });
      if (!author) setForm(EMPTY); // le mode édition est réinitialisé par le parent (key)
    } catch (e) {
      setErrors({ server: e.message });
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{author ? 'Modifier un auteur' : 'Ajouter un auteur'}</h2>
      <Field label="Nom" name="name" value={form.name} onChange={handleChange} error={errors.name} />
      <Field label="Année de naissance" name="yearBorn" type="number"
        value={form.yearBorn} onChange={handleChange} error={errors.yearBorn} />
      {errors.server && <p role="alert">{errors.server}</p>}
      <div className="actions">
        <button>{author ? 'Enregistrer' : 'Ajouter'}</button>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>Annuler</button>
        )}
      </div>
    </form>
  );
}
