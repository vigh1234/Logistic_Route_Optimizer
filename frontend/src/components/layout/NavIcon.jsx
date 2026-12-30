const PATHS = {
  overview: "M3 3h6v8H3zM11 3h6v5h-6zM11 10h6v7h-6zM3 13h6v4H3z",
  plan: "M5 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM15 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7 15h5a2.5 2.5 0 0 0 0-5H8a2.5 2.5 0 0 1 0-5h5",
  deliveries: "M10 2.5 17 6v8l-7 3.5L3 14V6zM3 6l7 3.5L17 6M10 9.5v8",
  roads: "M7 3 4 17M13 3l3 14M10 4v2.5M10 9v2.5M10 14v2.5",
  hubs: "M3 17V8l7-4.5L17 8v9M7 17v-6h6v6M7 14h6",
  insights: "M3 17h14M5.5 14V9M10 14V4M14.5 14V7",
  team: "M7.5 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 17c0-3 2.3-5 5.5-5s5.5 2 5.5 5M13 4a3 3 0 0 1 0 5.500M15 12.500c1.900.700 3 2.300 3 4.500"
};

export default function NavIcon({ name }) {
  return (
    <svg className="nav-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <path d={PATHS[name]} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
