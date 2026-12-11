import { useId, useState } from "react";

import { validateTodoTitle } from "../utils/todoValidation.js";

function highlightMatch(text, query) {
  const index = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (index < 0) return text;
  const end = index + query.length;
  return <>{text.slice(0, index)}<mark>{text.slice(index, end)}</mark>{text.slice(end)}</>;
}

export default function TodoItem({ todo, searchQuery, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const [attemptedSave, setAttemptedSave] = useState(false);
  const errorId = useId();
  const validationError = validateTodoTitle(draft);
  const showError = attemptedSave && Boolean(validationError);

  function startEditing() {
    setDraft(todo.text);
    setAttemptedSave(false);
    setEditing(true);
  }

  function saveEdit(event) {
    event.preventDefault();
    if (validationError) {
      setAttemptedSave(true);
      return;
    }
    onEdit(todo.id, draft.trim());
    setEditing(false);
  }

  return (
    <li className={todo.completed ? "todo-item completed" : "todo-item"}>
      <input type="checkbox" checked={todo.completed} onChange={() => onToggle(todo.id)}
        aria-label={`Отметить задачу: ${todo.text}`} />
      {editing ? (
        <form className="edit-form" onSubmit={saveEdit}>
          <div className="row">
            <input autoFocus value={draft} onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => { if (event.key === "Escape") setEditing(false); }}
              aria-label="Редактирование задачи" aria-invalid={showError}
              className={showError ? "is-invalid" : ""} aria-describedby={showError ? errorId : undefined} />
            <button type="submit">Сохранить</button>
            <button type="button" onClick={() => setEditing(false)}>Отмена</button>
          </div>
          {showError && <p id={errorId} className="error" role="alert">{validationError}</p>}
        </form>
      ) : (
        <>
          <span className="todo-text" onDoubleClick={startEditing}>{highlightMatch(todo.text, searchQuery)}</span>
          <button type="button" onClick={startEditing}>Изменить</button>
          <button type="button" onClick={() => onDelete(todo.id)}>Удалить</button>
        </>
      )}
    </li>
  );
}
