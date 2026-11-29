import { useState } from 'react';
import Field from './Field';
import { login, register } from '../api';
import { validateCredentials } from '../validation';

export default function LoginForm({ onSignIn }) {
  const [form, setForm] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(createAccount) {
    const found = validateCredentials(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    try {
      if (createAccount) await register(form);
      const { token } = await login(form);
      onSignIn(token);
    } catch (e) {
      setErrors({ server: e.message });
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(false);
      }}
    >
      <h2>Connexion</h2>
      <p>Connectez-vous pour ajouter, modifier ou supprimer des auteurs.</p>
      <Field label="Nom d'utilisateur" name="username" autoComplete="username"
        value={form.username} onChange={handleChange} error={errors.username} />
      <Field label="Mot de passe" name="password" type="password" autoComplete="current-password"
        value={form.password} onChange={handleChange} error={errors.password} />
      {errors.server && <p role="alert">{errors.server}</p>}
      <div className="actions">
        <button>Se connecter</button>
        <button type="button" className="secondary" onClick={() => submit(true)}>
          Créer un compte
        </button>
      </div>
    </form>
  );
}
