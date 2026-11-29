import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { useAuthors } from './hooks/useAuthors';
import AuthorList from './components/AuthorList';
import AuthorForm from './components/AuthorForm';
import LoginForm from './components/LoginForm';

export default function App() {
  const { token, signIn, signOut } = useAuth();
  const { authors, error, save, remove } = useAuthors(token);
  const [editing, setEditing] = useState(null);

  const handleSave = async (author) => {
    await save(author);
    setEditing(null);
  };

  return (
    <main>
      <header>
        <h1>Bibliothèque</h1>
        {token && <button className="secondary" onClick={signOut}>Se déconnecter</button>}
      </header>

      {error && <p role="alert">{error}</p>}
      <AuthorList authors={authors} canEdit={Boolean(token)} onEdit={setEditing} onDelete={remove} />

      {token ? (
        <AuthorForm
          key={editing?.id ?? 'new'}
          author={editing}
          onSubmit={handleSave}
          onCancel={editing ? () => setEditing(null) : undefined}
        />
      ) : (
        <LoginForm onSignIn={signIn} />
      )}
    </main>
  );
}
