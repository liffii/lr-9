const STORAGE_KEY = "todos";

export function readStoredTodos({ strict = false } = {}) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) {
      return saved.filter((todo) =>
        todo && (typeof todo.id === "number" || typeof todo.id === "string")
        && typeof todo.text === "string" && typeof todo.completed === "boolean"
      );
    }
  } catch (error) {
    if (strict) throw error;
    // Start with an empty list when stored data cannot be read.
  }
  return [];
}

export function saveTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}
