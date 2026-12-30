import { useTitle } from "../../hooks/useTitle";
import { demoHubs, demoRoads, planDemoRoute } from "../../utils/demoNetwork";
import NetworkMap from "../map/NetworkMap";
import Logo from "./Logo";

const { path } = planDemoRoute(demoRoads, "Delhi", "Chennai");

export default function AuthLayout({ title, intro, children }) {
  useTitle(title);
  return (
    <main className="auth">
      <div className="auth__form">
        <Logo />
        <div className="auth__panel">
          <h1>{title}</h1>
          <p>{intro}</p>
          {children}
        </div>
      </div>
      <div className="auth__map" aria-hidden="true">
        <NetworkMap hubs={demoHubs} roads={demoRoads} path={path} undirected />
      </div>
    </main>
  );
}
