/** A small network that lets visitors try rerouting on the landing page. */
const hub = (id, longitude, latitude) => ({ _id: id, city: id, location: { latitude, longitude } });
const road = (sourceHub, destinationHub, distance, travelTime) => ({
  _id: `${sourceHub}-${destinationHub}`, sourceHub, destinationHub, distance, travelTime,
  fuelCost: Math.round(distance * 0.25), trafficMultiplier: 1, isBlocked: false
});

export const demoHubs = [
  hub("Delhi", 77.27, 28.55), hub("Jaipur", 75.83, 26.78), hub("Lucknow", 80.89, 26.78),
  hub("Ahmedabad", 72.38, 22.99), hub("Bhopal", 77.53, 23.08), hub("Kolkata", 88.29, 22.68),
  hub("Nagpur", 79.0, 20.93), hub("Mumbai", 73.06, 19.3), hub("Hyderabad", 78.26, 17.53),
  hub("Bhubaneswar", 85.85, 20.32), hub("Bengaluru", 77.39, 13.1), hub("Chennai", 79.95, 12.97)
];

export const demoRoads = [
  road("Delhi", "Jaipur", 280, 300), road("Delhi", "Lucknow", 550, 480), road("Delhi", "Bhopal", 780, 780),
  road("Jaipur", "Ahmedabad", 675, 660), road("Lucknow", "Kolkata", 990, 1020), road("Lucknow", "Bhopal", 630, 720),
  road("Ahmedabad", "Mumbai", 530, 540), road("Ahmedabad", "Bhopal", 580, 630), road("Bhopal", "Nagpur", 350, 420),
  road("Nagpur", "Mumbai", 700, 540), road("Nagpur", "Hyderabad", 500, 510), road("Nagpur", "Bhubaneswar", 830, 960),
  road("Kolkata", "Bhubaneswar", 440, 480), road("Mumbai", "Hyderabad", 710, 720), road("Hyderabad", "Bengaluru", 575, 540),
  road("Hyderabad", "Chennai", 630, 660), road("Bhubaneswar", "Chennai", 1230, 1200), road("Bengaluru", "Chennai", 345, 360)
];

const roadCost = (r) => r.distance * 0.4 + r.travelTime * r.trafficMultiplier * 0.4 + r.fuelCost * 0.2;

/** Same cost formula as the API. A linear scan is enough for a dozen hubs. */
export function planDemoRoute(roads, source, destination) {
  const best = new Map([[source, { cost: 0, legs: [] }]]);
  const settled = new Set();
  for (;;) {
    let current = null;
    for (const [id, entry] of best) {
      if (!settled.has(id) && (current === null || entry.cost < best.get(current).cost)) current = id;
    }
    if (current === null) return null;
    if (current === destination) break;
    settled.add(current);
    for (const r of roads) {
      if (r.isBlocked || (r.sourceHub !== current && r.destinationHub !== current)) continue;
      const to = r.sourceHub === current ? r.destinationHub : r.sourceHub;
      const cost = best.get(current).cost + roadCost(r);
      if (cost < (best.get(to)?.cost ?? Infinity)) {
        const leg = { from: current, to, distance: r.distance, travelTime: r.travelTime, fuelCost: r.fuelCost };
        best.set(to, { cost, legs: [...best.get(current).legs, leg] });
      }
    }
  }
  const { cost, legs } = best.get(destination);
  return {
    path: [source, ...legs.map((leg) => leg.to)],
    legs,
    totalCost: cost,
    totalDistance: legs.reduce((sum, leg) => sum + leg.distance, 0),
    totalTravelTime: legs.reduce((sum, leg) => sum + leg.travelTime, 0)
  };
}
