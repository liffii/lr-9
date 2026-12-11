import TodoItem from "./TodoItem.jsx";

const emptyMessages = {
  all: "Задач пока нет",
  active: "Активных задач нет",
  completed: "Выполненных задач нет",
};

export default function TodoList({ todos, filter, totalCount, searchQuery, isSearching, searchError, onToggle, onDelete, onEdit }) {
  if (searchError) return <p className="error" role="alert">{searchError}</p>;
  if (isSearching) return null;
  if (todos.length === 0) {
    if (searchQuery) return <p className="empty">По вашему запросу задачи не найдены</p>;
    return <p className="empty">{emptyMessages[totalCount === 0 ? "all" : filter]}</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} searchQuery={searchQuery} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />
      ))}
    </ul>
  );
}
