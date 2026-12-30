import { plural } from "../../utils/format";
import Button from "./Button";

export default function Pagination({ pagination, noun, nouns, onPage }) {
  if (!pagination) return null;
  const { page, pages, total } = pagination;
  return (
    <nav className="pagination" aria-label="Pages">
      <span>{plural(total, noun, nouns)}</span>
      {pages > 1 && (
        <div className="pagination__controls">
          <Button size="small" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</Button>
          <span>Page {page} of {pages}</span>
          <Button size="small" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</Button>
        </div>
      )}
    </nav>
  );
}
