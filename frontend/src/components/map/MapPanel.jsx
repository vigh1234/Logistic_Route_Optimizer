import { Empty, LoadError, Loading } from "../common/States";
import MapLegend from "./MapLegend";
import NetworkMap from "./NetworkMap";

/** The map with its loading, error and empty states. `network` comes from useNetwork. */
export default function MapPanel({ network, path, pathLabel, onSelectRoad, hint }) {
  const { hubs, roads, truncated, error, reload } = network;
  if (!hubs) return <div className="map-panel">{error ? <LoadError error={error} onRetry={reload} /> : <Loading label="Drawing the map" />}</div>;
  if (!hubs.length) {
    return <div className="map-panel"><Empty title="No hubs yet"><p>Add hubs and roads to see your network here.</p></Empty></div>;
  }
  return (
    <div className="map-panel">
      <NetworkMap hubs={hubs} roads={roads} path={path} onSelectRoad={onSelectRoad} />
      <MapLegend showPath={path?.length > 1} pathLabel={pathLabel}>{hint}</MapLegend>
      {truncated && <p className="map-panel__note">This network is too large to draw in full, so only part of it is shown.</p>}
    </div>
  );
}
