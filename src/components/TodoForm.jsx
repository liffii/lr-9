import { useRef, useState } from "react";
import { MAX_TODO_LENGTH, validateTodoTitle } from "../utils/todoValidation.js";

export default function TodoForm({ onAdd }) {
  const [text, setText] = useState("");
  const [touched, setTouched] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const inputRef = useRef(null);
  const error = validateTodoTitle(text);
  const isTooLong = text.length > MAX_TODO_LENGTH;
  const isNearLimit = text.length >= MAX_TODO_LENGTH - 15 && !isTooLong;
  const showError = Boolean(error) && (isTooLong || touched || hasSubmitted);
  const describedBy = showError ? "todo-form-error todo-form-counter" : "todo-form-counter";

  function handleSubmit(event) {
    event.preventDefault();
    if (error) {
      setHasSubmitted(true);
      inputRef.current.focus();
      return;
    }
    onAdd(text.trim());
    setText("");
    setTouched(false);
    setHasSubmitted(false);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="row">
        <input ref={inputRef} className={showError ? "is-invalid" : ""}
          value={text} onChange={(event) => setText(event.target.value)}
          onBlur={() => setTouched(true)} placeholder="Новая задача"
          aria-label="Текст новой задачи" aria-invalid={showError} aria-describedby={describedBy} />
        <button className="primary" type="submit" disabled={isTooLong}>Добавить</button>
      </div>
      <div className="form-meta">
        {showError && <p id="todo-form-error" className="error" role="alert">{error}</p>}
        <span id="todo-form-counter" className={isTooLong ? "error" : isNearLimit ? "near-limit" : ""}>
          {text.length} / {MAX_TODO_LENGTH}
        </span>
      </div>
    </form>
  );
}
