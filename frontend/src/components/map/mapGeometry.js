const PADDING = { x: 116, y: 36 };
const LANE_GAP = 2.6;
const LABEL_SIDES = [
  { anchor: "start", x: 12, y: 5 },
  { anchor: "end", x: -12, y: 5 },
  { anchor: "middle", x: 0, y: -13 },
  { anchor: "middle", x: 0, y: 23 }
];

const hasLocation = (hub) => Number.isFinite(hub.location?.latitude) && Number.isFinite(hub.location?.longitude);

/** Projects hubs into a width × height box, keeping true proportions. */
export function projectHubs(hubs, width, height) {
  const placed = hubs.filter(hasLocation);
  if (!placed.length) return new Map();
  const latitudes = placed.map((hub) => hub.location.latitude);
  const middle = (Math.min(...latitudes) + Math.max(...latitudes)) / 2;
  const squeeze = Math.cos((middle * Math.PI) / 180);
  const raw = placed.map((hub) => ({ hub, x: hub.location.longitude * squeeze, y: -hub.location.latitude }));

  const minX = Math.min(...raw.map((p) => p.x));
  const minY = Math.min(...raw.map((p) => p.y));
  const spanX = Math.max(...raw.map((p) => p.x)) - minX;
  const spanY = Math.max(...raw.map((p) => p.y)) - minY;
  const scale = Math.min(
    spanX ? (width - PADDING.x * 2) / spanX : Infinity,
    spanY ? (height - PADDING.y * 2) / spanY : Infinity
  );
  const k = Number.isFinite(scale) ? scale : 1;
  const offsetX = (width - spanX * k) / 2;
  const offsetY = (height - spanY * k) / 2;
  return new Map(raw.map(({ hub, x, y }) => [hub._id, { hub, x: offsetX + (x - minX) * k, y: offsetY + (y - minY) * k }]));
}

/** A lane for each road. Two-way pairs run side by side; traffic keeps left. */
export function layoutRoads(roads, points, undirected) {
  const keys = new Set(roads.map((road) => `${road.sourceHub}>${road.destinationHub}`));
  return roads.flatMap((road) => {
    const a = points.get(road.sourceHub);
    const b = points.get(road.destinationHub);
    if (!a || !b) return [];
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const twoWay = undirected || keys.has(`${road.destinationHub}>${road.sourceHub}`);
    const shift = twoWay && !undirected ? LANE_GAP : 0;
    const nx = ((b.y - a.y) / length) * shift;
    const ny = (-(b.x - a.x) / length) * shift;
    const line = { x1: a.x + nx, y1: a.y + ny, x2: b.x + nx, y2: b.y + ny };
    return [{
      road,
      oneWay: !twoWay,
      line,
      // Just short of halfway, so markers on opposite lanes don't overlap.
      middle: { x: line.x1 + (line.x2 - line.x1) * 0.45, y: line.y1 + (line.y2 - line.y1) * 0.45 },
      angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI
    }];
  });
}

const CHARACTER_WIDTH = 9.5;
const LABEL_HEIGHT = 18;

function labelBox({ x, y, hub }, side) {
  const width = hub.city.length * CHARACTER_WIDTH;
  const left = { start: x + side.x, end: x + side.x - width, middle: x - width / 2 }[side.anchor];
  const top = y + side.y - LABEL_HEIGHT + 4;
  return { left, right: left + width, top, bottom: top + LABEL_HEIGHT };
}

const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/** Whether a line passes through a box, checked at close intervals. */
function crosses({ x1, y1, x2, y2 }, box) {
  const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 6);
  for (let i = 0; i <= steps; i += 1) {
    const x = x1 + ((x2 - x1) * i) / steps;
    const y = y1 + ((y2 - y1) * i) / steps;
    if (x > box.left && x < box.right && y > box.top && y < box.bottom) return true;
  }
  return false;
}

/** Gives each label the side of its hub with the fewest collisions. */
export function placeLabels(points, lanes) {
  // Comparing every label with every road only pays off on maps that can show labels clearly.
  if (points.size * lanes.length > 40000) return new Map([...points.keys()].map((id) => [id, LABEL_SIDES[0]]));
  const placed = [];
  const chosen = new Map();
  for (const [id, point] of points) {
    let best;
    for (const side of LABEL_SIDES) {
      const box = labelBox(point, side);
      let score = lanes.filter(({ line }) => crosses(line, box)).length;
      score += 5 * placed.filter((other) => overlaps(box, other)).length;
      for (const [otherId, { x, y }] of points) {
        if (otherId !== id && overlaps(box, { left: x - 9, right: x + 9, top: y - 9, bottom: y + 9 })) score += 5;
      }
      if (!best || score < best.score) best = { side, box, score };
    }
    placed.push(best.box);
    chosen.set(id, best.side);
  }
  return chosen;
}
