import { Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import { GuestOnly, RequireAdmin, RequireAuth } from "./components/layout/RouteGuards";
import DeliveriesPage from "./pages/DeliveriesPage";
import HubsPage from "./pages/HubsPage";
import InsightsPage from "./pages/InsightsPage";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import OverviewPage from "./pages/OverviewPage";
import PlanRoutePage from "./pages/PlanRoutePage";
import RoadsPage from "./pages/RoadsPage";
import SignupPage from "./pages/SignupPage";
import TeamPage from "./pages/TeamPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<OverviewPage />} />
          <Route path="plan" element={<PlanRoutePage />} />
          <Route path="deliveries" element={<DeliveriesPage />} />
          <Route path="roads" element={<RoadsPage />} />
          <Route path="hubs" element={<HubsPage />} />
          <Route path="insights" element={<InsightsPage />} />
          <Route element={<RequireAdmin />}>
            <Route path="team" element={<TeamPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
