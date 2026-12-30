import { Empty, LoadError, Loading } from "./States";

/** columns: [{ header, cell(row), numeric, hidden }]. Handles loading, errors and no rows. */
export default function DataTable({ caption, columns, rows, loading, error, onRetry, empty }) {
  if (error && !rows) return <LoadError error={error} onRetry={onRetry} />;
  if (!rows) return <Loading />;
  if (!rows.length) return loading ? <Loading /> : <Empty {...empty} />;
  const visible = columns.filter((column) => !column.hidden);
  return (
    <div className="table-scroll" aria-busy={loading}>
      <table>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>{visible.map(({ header, numeric, actions }) => (
            <th key={header} scope="col" className={numeric ? "numeric" : undefined}>
              {actions ? <span className="visually-hidden">{header}</span> : header}
            </th>
          ))}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id}>
              {visible.map(({ header, cell, numeric, actions }) => (
                <td key={header} className={numeric ? "numeric" : actions ? "actions" : undefined}>{cell(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
