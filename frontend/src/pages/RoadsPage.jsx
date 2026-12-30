import { useState } from "react";
import { deleteRoute, fetchRoutes } from "../api/routesApi";
import Button from "../components/common/Button";
import ConfirmModal from "../components/common/ConfirmModal";
import DataTable from "../components/common/DataTable";
import ListToolbar from "../components/common/ListToolbar";
import Pagination from "../components/common/Pagination";
import { ConditionTag } from "../components/common/Tag";
import RoadForm from "../components/forms/RoadForm";
import TrafficForm from "../components/forms/TrafficForm";
import PageHeader from "../components/layout/PageHeader";
import { describeRoad } from "../components/map/roadLookup";
import { useAuth } from "../context/AuthContext";
import { useLive } from "../context/LiveContext";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";
import { useListParams } from "../hooks/useListParams";
import { useNetwork } from "../hooks/useNetwork";
import { formatDistance, formatDuration, formatNumber } from "../utils/format";
import { canDispatch, isAdmin } from "../utils/permissions";

const FILTERS = [["", "All"], ["clear", "Clear"], ["congested", "Slow"], ["blocked", "Closed"]];

export default function RoadsPage() {
  const { user } = useAuth();
  const { revision } = useLive();
  const toast = useToast();
  const network = useNetwork();
  const { page, condition, search, update } = useListParams();
  const query = { page, limit: 15, condition, search };
  const { data, error, loading, reload } = useApi(() => fetchRoutes(query), JSON.stringify({ ...query, revision }));
  const [dialog, setDialog] = useState(null); // { type: "add" | "traffic" | "delete", road }

  const close = () => setDialog(null);
  const saved = () => { close(); reload(); };
  const nameOf = (road) => `${road.sourceHub?.city || "Deleted hub"} to ${road.destinationHub?.city || "deleted hub"}`;

  const columns = [
    { header: "Road", cell: (road) => <strong>{nameOf(road)}</strong> },
    { header: "Condition", cell: (road) => <ConditionTag road={road} /> },
    { header: "Distance", numeric: true, cell: (road) => formatDistance(road.distance) },
    { header: "Drive time now", numeric: true, cell: (road) => (road.isBlocked ? "–" : formatDuration(road.travelTime * road.trafficMultiplier)) },
    { header: "Fuel (₹ hundreds)", numeric: true, cell: (road) => formatNumber(road.fuelCost) },
    {
      header: "Actions", actions: true, hidden: !canDispatch(user),
      cell: (road) => (
        <>
          <Button size="small" aria-label={`Report traffic on ${nameOf(road)}`} onClick={() => setDialog({ type: "traffic", road })}>Report traffic</Button>
          {isAdmin(user) && <Button size="small" variant="quiet" aria-label={`Delete ${nameOf(road)}`} onClick={() => setDialog({ type: "delete", road })}>Delete</Button>}
        </>
      )
    }
  ];

  return (
    <>
      <PageHeader title="Roads">
        {isAdmin(user) && <Button variant="primary" onClick={() => setDialog({ type: "add" })}>Add road</Button>}
      </PageHeader>
      <ListToolbar options={FILTERS} value={condition} onFilter={(value) => update({ condition: value })}
        search={search} onSearch={(value) => update({ search: value })} searchLabel="Search by city" />
      <DataTable caption="Roads" columns={columns} rows={data?.data} loading={loading} error={error} onRetry={reload}
        empty={condition || search ? { title: "No roads match", children: <p>Try another filter or city.</p> }
          : { title: "No roads yet", children: <p>{isAdmin(user) ? "Add a road to join two hubs." : "An admin needs to add roads first."}</p> }} />
      <Pagination pagination={data?.pagination} noun="road" onPage={(next) => update({ page: next })} />

      {dialog?.type === "add" && <RoadForm hubs={network.hubs} onClose={close} onSaved={saved} />}
      {dialog?.type === "traffic" && (
        <TrafficForm {...describeRoad(dialog.road, network)} from={dialog.road.sourceHub?.city} to={dialog.road.destinationHub?.city} onClose={close} onSaved={saved} />
      )}
      {dialog?.type === "delete" && (
        <ConfirmModal title={`Delete ${nameOf(dialog.road)}?`} confirmLabel="Delete road" cancelLabel="Keep road" onClose={close}
          onConfirm={async () => { await deleteRoute(dialog.road._id); toast("Road deleted"); saved(); }}>
          Only this direction is removed, and it can’t be undone. Pending deliveries that use it get a new path. To stop traffic for a while, close the road instead.
        </ConfirmModal>
      )}
    </>
  );
}
