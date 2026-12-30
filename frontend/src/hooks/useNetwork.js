import { fetchNetwork } from "../api/analyticsApi";
import { useLive } from "../context/LiveContext";
import { useApi } from "./useApi";

/** Hubs and roads for the map and pickers, kept in step with live changes. */
export function useNetwork() {
  const { revision } = useLive();
  const { data, error, reload } = useApi(fetchNetwork, `network:${revision}`);
  return { hubs: data?.hubs, roads: data?.routes, truncated: data?.truncated, error, reload };
}
