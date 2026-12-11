import { useRef } from "react";

export default function TodoSearch({
  value, onChange, isSearching, matchCount, totalCount, showCount,
  history, onSelectHistory, onClearHistory,
}) {
  const inputRef = useRef(null);

  function clearSearch() {
    onChange("");
    inputRef.current.focus();
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      clearSearch();
    }
  }

  return (
    <section className="search" aria-label="Поиск задач">
      <div className="row">
        <input ref={inputRef} type="search" value={value}
          onChange={(event) => onChange(event.target.value)} onKeyDown={handleKeyDown}
          aria-label="Поиск по задачам" placeholder="Поиск по задачам" />
        {value !== "" && <button type="button" onClick={clearSearch}>Очистить</button>}
      </div>
      <div className="search-status" role="status">
        {isSearching && "Поиск..."}
        {showCount && `Найдено: ${matchCount} из ${totalCount}`}
      </div>
      {history.length > 0 && (
        <div className="history" role="group" aria-label="История поиска">
          {history.map((query) => (
            <button type="button" key={query} onClick={() => onSelectHistory(query)}>{query}</button>
          ))}
          <button type="button" onClick={onClearHistory}>Очистить историю</button>
        </div>
      )}
    </section>
  );
}
