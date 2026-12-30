import { useMemo } from "react";
import { formatDistance, roadCondition } from "../../utils/format";
import { layoutRoads, placeLabels, projectHubs } from "./mapGeometry";

const WIDTH = 760;
const HEIGHT = 700;

/**
 * Schematic road map drawn from hub coordinates.
 * path: hub ids to highlight. onSelectRoad: makes roads clickable.
 * undirected: each road stands for both directions.
 */
export default function NetworkMap({ hubs, roads, path = [], onSelectRoad, undirected = false, label = "Map of hubs and roads" }) {
  const { points, lanes, labels } = useMemo(() => {
    const projected = projectHubs(hubs, WIDTH, HEIGHT);
    const laidOut = layoutRoads(roads, projected, undirected);
    return { points: projected, lanes: laidOut, labels: placeLabels(projected, laidOut) };
  }, [hubs, roads, undirected]);

  const onPath = new Set(path);
  const pathPoints = path.map((id) => points.get(id)).filter(Boolean);
  const pathLine = pathPoints.map(({ x, y }) => `${x},${y}`).join(" ");
  const cityOf = (id) => points.get(id).hub.city;

  return (
    <svg className="map" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role={onSelectRoad ? "group" : "img"} aria-label={label}>
      {pathPoints.length > 1 && <polyline className="map__path-bed" points={pathLine} />}
      {lanes.map(({ road, line, middle, angle, oneWay }) => {
        const condition = roadCondition(road);
        const name = `${cityOf(road.sourceHub)} to ${cityOf(road.destinationHub)}, ${formatDistance(road.distance)}, ${condition.label}`;
        const interactive = onSelectRoad && {
          role: "button",
          tabIndex: 0,
          "aria-label": name,
          onClick: () => onSelectRoad(road),
          onKeyDown: (event) => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            onSelectRoad(road);
          }
        };
        return (
          <g key={road._id} className={`map__road map__road--${condition.key} ${onSelectRoad ? "map__road--active" : ""}`} {...interactive}>
            <title>{name}</title>
            <line className="map__hit" {...line} />
            <line className="map__lane" {...line} />
            {oneWay && condition.key !== "blocked" && (
              <path className="map__arrow" d="M-5,-5 L5,0 L-5,5" transform={`translate(${middle.x} ${middle.y}) rotate(${angle})`} />
            )}
            {condition.key === "blocked" && (
              <g transform={`translate(${middle.x} ${middle.y})`}>
                <circle className="map__closed" r="8" />
                <line className="map__closed-bar" x1="-4.5" x2="4.5" y1="0" y2="0" />
              </g>
            )}
          </g>
        );
      })}
      {pathPoints.length > 1 && <polyline key={path.join()} className="map__path" points={pathLine} pathLength="1" />}
      {[...points].map(([id, { hub, x, y }]) => {
        const side = labels.get(id);
        const highlighted = onPath.has(id);
        const isEnd = pathPoints.length > 1 && (id === path[0] || id === path[path.length - 1]);
        return (
          <g key={id} transform={`translate(${x} ${y})`}
            className={`map__hub ${highlighted ? "map__hub--on" : ""} ${isEnd ? "map__hub--end" : ""} ${hub.status === "inactive" ? "map__hub--off" : ""}`}>
            <circle r={isEnd ? 9 : highlighted ? 7 : 5} />
            <text x={side.x} y={side.y} textAnchor={side.anchor}>{hub.city}</text>
          </g>
        );
      })}
    </svg>
  );
}
