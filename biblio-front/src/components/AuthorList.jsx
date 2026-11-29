export default function AuthorList({ authors, canEdit, onEdit, onDelete }) {
  if (authors.length === 0) return <p>Aucun auteur pour l'instant.</p>;

  const confirmDelete = (author) => {
    if (window.confirm(`Supprimer ${author.name} ?`)) onDelete(author.id);
  };

  return (
    <ul>
      {authors.map((author) => (
        <li key={author.id}>
          <span>{author.name} ({author.yearBorn})</span>
          {canEdit && (
            <span className="actions">
              <button className="secondary" onClick={() => onEdit(author)}>Modifier</button>
              <button className="secondary" onClick={() => confirmDelete(author)}>Supprimer</button>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
