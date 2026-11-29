import { useRef, useState } from 'react';
import MaterialIcon from './MaterialIcon';

export default function WatchlistItem({ item, onRename, onToggle, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const editButton = useRef(null);
  const editInput = useRef(null);

  function startEditing() {
    setDraft(item.title);
    setError('');
    setEditing(true);
  }

  function finishEditing() {
    setEditing(false);
    requestAnimationFrame(() => editButton.current?.focus());
  }

  function save(event) {
    event.preventDefault();
    const title = draft.trim();
    if (!title) {
      setError('Enter a title before saving.');
      editInput.current.focus();
      return;
    }
    onRename(item.id, title);
    finishEditing();
  }

  if (editing) {
    return (
      <li className="watch-row editing">
        <form className="edit-form" onSubmit={save}
          onKeyDown={(event) => { if (event.key === 'Escape') finishEditing(); }}>
          <label className="edit-label" htmlFor={`edit-${item.id}`}>Edit title</label>
          <div className="edit-controls">
            <input id={`edit-${item.id}`} autoFocus ref={editInput} autoComplete="off"
              value={draft} onChange={(event) => { setDraft(event.target.value); setError(''); }}
              aria-invalid={Boolean(error)} aria-describedby={error ? `error-${item.id}` : undefined} />
            <button className="action primary-action" type="submit"><MaterialIcon>check</MaterialIcon> Save</button>
            <button className="action" type="button" onClick={finishEditing}>Cancel</button>
          </div>
          {error && <p className="edit-error" id={`error-${item.id}`} role="alert">{error}</p>}
        </form>
      </li>
    );
  }

  return (
    <li className={`watch-row${item.watched ? ' watched' : ''}`}>
      <span className="item-title">{item.title}</span>
      <div className="row-actions">
        <button className="action state-action" aria-pressed={item.watched}
          title={item.watched ? 'Move back to To watch' : 'Mark as watched'}
          aria-label={`Watched: ${item.title}`} onClick={() => onToggle(item)}>
          <MaterialIcon>{item.watched ? 'check_circle' : 'radio_button_unchecked'}</MaterialIcon>
          {item.watched ? 'Watched' : 'To watch'}
        </button>
        <button className="action" ref={editButton} aria-label={`Edit ${item.title}`} onClick={startEditing}>
          <MaterialIcon>edit</MaterialIcon> Edit
        </button>
        <button className="action delete-action" aria-label={`Delete ${item.title}`} onClick={() => onDelete(item)}>
          <MaterialIcon>delete_outline</MaterialIcon> Delete
        </button>
      </div>
    </li>
  );
}
