import { useEffect, useMemo, useState } from "react";
import TodoForm from "./components/TodoForm.jsx";
import TodoFilters from "./components/TodoFilters.jsx";
import TodoList from "./components/TodoList.jsx";
import { readStoredTodos, saveTodos } from "./utils/todoStorage.js";
import TodoSearch from "./components/TodoSearch.jsx";
import { useDebounce } from "./hooks/useDebounce.js";
import { searchTodos } from "./api/todosApi.js";
import "./App.css";

export default function App() {
  const [todos, setTodos] = useState(readStoredTodos);
  const [filter, setFilter] = useState("all");
  const [storageError, setStorageError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedHistoryQuery, setSelectedHistoryQuery] = useState(null);
  const [searchResult, setSearchResult] = useState(null);
  const [history, setHistory] = useState([]);

  const trimmedQuery = searchQuery.trim();
  const searchInput = useMemo(() => ({ query: trimmedQuery }), [trimmedQuery]);
  const debouncedInput = useDebounce(searchInput, 300);
  const isSearchActive = Boolean(trimmedQuery);
  const currentResult = searchResult?.query === trimmedQuery ? searchResult : null;
  const isSearching = isSearchActive && currentResult === null;

  useEffect(() => {
    try {
      saveTodos(todos);
      setStorageError("");
    } catch {
      setStorageError("Не удалось сохранить задачи в браузере");
    }
  }, [todos]);

  useEffect(() => {
    if (!trimmedQuery || selectedHistoryQuery !== null || searchInput !== debouncedInput) return;

    const controller = new AbortController();
    searchTodos(trimmedQuery, { signal: controller.signal })
      .then(({ matches, snapshot }) => {
        if (controller.signal.aborted) return;
        setSearchResult({ query: trimmedQuery, matches, snapshot });
        setHistory((previous) => [
          trimmedQuery,
          ...previous.filter((query) => query.toLowerCase() !== trimmedQuery.toLowerCase()),
        ].slice(0, 5));
      })
      .catch((error) => {
        if (controller.signal.aborted || error.name === "AbortError") return;
        setSearchResult({ query: trimmedQuery, error: "Не удалось выполнить поиск задач" });
      });

    return () => controller.abort();
  }, [debouncedInput, searchInput, selectedHistoryQuery, trimmedQuery]);

  function changeSearch(value) {
    if (value.trim() !== trimmedQuery) {
      setSelectedHistoryQuery(null);
      setSearchResult(null);
    }
    setSearchQuery(value);
  }

  function selectHistory(query) {
    const normalized = query.toLowerCase();
    setSearchQuery(query);
    setSelectedHistoryQuery(query);
    setSearchResult({
      query,
      matches: todos.filter((todo) => todo.text.toLowerCase().includes(normalized)),
      snapshot: todos,
    });
    setHistory((previous) => [query, ...previous.filter((item) => item !== query)]);

  }

  function addTodo(text) {
    const todo = { id: crypto.randomUUID(), text, completed: false };
    setTodos((current) => [...current, todo]);
  }

  function toggleTodo(id) {
    setTodos((current) => current.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  }

  function deleteTodo(id) {
    setTodos((current) => current.filter((todo) => todo.id !== id));
  }

  function editTodo(id, text) {
    setTodos((current) => current.map((todo) =>
      todo.id === id ? { ...todo, text } : todo
    ));
  }

  function clearCompleted() {
    setTodos((current) => current.filter((todo) => !todo.completed));
  }

  const visibleBaseTodos = useMemo(() => {
    if (!isSearchActive) return todos;
    if (!currentResult?.matches) return [];

    const matchedIds = new Set(currentResult.matches.map((todo) => todo.id));
    const previousById = new Map(currentResult.snapshot.map((todo) => [todo.id, todo.text]));
    const query = trimmedQuery.toLowerCase();

    return todos.filter((todo) => {
      if (previousById.get(todo.id) === todo.text) return matchedIds.has(todo.id);
      return todo.text.toLowerCase().includes(query);
    });
  }, [currentResult, isSearchActive, todos, trimmedQuery]);

  const filteredTodos = visibleBaseTodos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });
  const activeCount = todos.filter((todo) => !todo.completed).length;

  return (
    <main className="app">
      <h1>Список задач</h1>
      <TodoForm onAdd={addTodo} />
      {storageError && <p role="alert">{storageError}</p>}
      <TodoSearch value={searchQuery} onChange={changeSearch} isSearching={isSearching}
        matchCount={visibleBaseTodos.length} totalCount={todos.length}
        showCount={Boolean(currentResult?.matches)} history={history}
        onSelectHistory={selectHistory} onClearHistory={() => setHistory([])} />
      <TodoFilters filter={filter} onChange={setFilter} activeCount={activeCount}
        completedCount={todos.length - activeCount} onClearCompleted={clearCompleted} />
      <TodoList todos={filteredTodos} filter={filter} totalCount={todos.length}
        searchQuery={trimmedQuery} isSearching={isSearching} searchError={currentResult?.error}
        onToggle={toggleTodo} onDelete={deleteTodo} onEdit={editTodo} />
    </main>
  );
}
