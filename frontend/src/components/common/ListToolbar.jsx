import { useEffect, useState } from "react";
import { useDebounced } from "../../hooks/useDebounced";

/** Filter tabs plus search. options: [[value, label]]. */
export default function ListToolbar({ options, value = "", onFilter, search = "", onSearch, searchLabel }) {
  const [text, setText] = useState(search);
  const debounced = useDebounced(text);
  useEffect(() => {
    if (debounced.trim() !== search) onSearch(debounced.trim());
    // Only typing should trigger a search.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  return (
    <div className="toolbar">
      <div className="tabs" role="group" aria-label="Filter">
        {options.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={key === value} onClick={() => onFilter(key)}>{label}</button>
        ))}
      </div>
      <input type="search" aria-label={searchLabel} placeholder={searchLabel} maxLength={80} value={text} onChange={(event) => setText(event.target.value)} />
    </div>
  );
}
