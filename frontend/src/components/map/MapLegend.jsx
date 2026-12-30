export default function MapLegend({ showPath, pathLabel = "Best route", hideSlow, children }) {
  return (
    <div className="legend">
      <span><i className="legend__line legend__line--clear" />Clear</span>
      {!hideSlow && <span><i className="legend__line legend__line--congested" />Slow</span>}
      <span><i className="legend__line legend__line--blocked" />Closed</span>
      {showPath && <span><i className="legend__line legend__line--path" />{pathLabel}</span>}
      {children && <span className="legend__hint">{children}</span>}
    </div>
  );
}
