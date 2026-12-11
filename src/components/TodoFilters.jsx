const filters = [
  ["all", "Все"],
  ["active", "Активные"],
  ["completed", "Выполненные"],
];

export default function TodoFilters({ filter, onChange, activeCount, completedCount, onClearCompleted }) {
  return (
    <div className="controls">
      <div className="filters" role="group" aria-label="Фильтр задач">
        {filters.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={filter === value} onClick={() => onChange(value)}>
            {label}
          </button>
        ))}
      </div>
      <div className="summary">
        <span>Активных задач: {activeCount}</span>
        <button type="button" disabled={completedCount === 0} onClick={onClearCompleted}>
          Удалить выполненные
        </button>
      </div>
    </div>
  );
}
