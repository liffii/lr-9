import { readStoredTodos } from "../utils/todoStorage.js";

const MOCK_DELAY_MS = 250;

function createAbortError() {
  return new DOMException("Поиск отменён", "AbortError");
}

export function searchTodos(query, { signal } = {}) {
  const normalized = query.trim().toLowerCase();

  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(createAbortError());
      return;
    }

    console.info(`[API] searchTodos("${normalized}")`);
    const onAbort = () => {
      clearTimeout(timerId);
      reject(createAbortError());
    };

    const timerId = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      try {
        const snapshot = readStoredTodos({ strict: true });
        const matches = snapshot.filter((todo) => todo.text.toLowerCase().includes(normalized));
        resolve({ matches, snapshot });
      } catch (error) {
        reject(error);
      }
    }, MOCK_DELAY_MS);

    signal?.addEventListener("abort", onAbort, { once: true });
  });
}
