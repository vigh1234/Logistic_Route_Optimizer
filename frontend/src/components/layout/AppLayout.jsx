import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useLive } from "../../context/LiveContext";
import { isAdmin, ROLES } from "../../utils/permissions";
import Logo from "./Logo";
import NavIcon from "./NavIcon";

const LINKS = [
  ["/app", "Overview", "overview"],
  ["/app/plan", "Plan route", "plan"],
  ["/app/deliveries", "Deliveries", "deliveries"],
  ["/app/roads", "Roads", "roads"],
  ["/app/hubs", "Hubs", "hubs"],
  ["/app/insights", "Insights", "insights"]
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { connected } = useLive();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => setMenuOpen(false), [pathname]);
  const links = isAdmin(user) ? [...LINKS, ["/app/team", "Team", "team"]] : LINKS;

  return (
    <div className="shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="sidebar">
        <div className="sidebar__top">
          <Logo to="/app" />
          <button type="button" className="sidebar__toggle" aria-expanded={menuOpen} aria-controls="app-menu" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
        <div id="app-menu" className={`sidebar__menu ${menuOpen ? "is-open" : ""}`}>
          <nav aria-label="Main">
            {links.map(([to, label, icon]) => <NavLink key={to} to={to} end={to === "/app"}><NavIcon name={icon} />{label}</NavLink>)}
          </nav>
          <div className="sidebar__user">
            <span className={`live ${connected ? "live--on" : ""}`}>{connected ? "Live updates on" : "Reconnecting"}</span>
            <div>
              <span className="sidebar__name">{user.name}<small>{ROLES[user.role].label}</small></span>
              <button type="button" onClick={logout}>Log out</button>
            </div>
          </div>
        </div>
      </header>
      <main id="main" className="page"><Outlet /></main>
    </div>
  );
}
