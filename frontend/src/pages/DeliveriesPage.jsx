import { useState } from "react";
import { fetchDeliveries } from "../api/deliveriesApi";
import Button from "../components/common/Button";
import DataTable from "../components/common/DataTable";
import ListToolbar from "../components/common/ListToolbar";
import Pagination from "../components/common/Pagination";
import { DeliveryTag } from "../components/common/Tag";
import DeliveryForm from "../components/forms/DeliveryForm";
import PageHeader from "../components/layout/PageHeader";
import DeliveryDetail from "../components/routing/DeliveryDetail";
import { useAuth } from "../context/AuthContext";
import { useLive } from "../context/LiveContext";
import { useApi } from "../hooks/useApi";
import { useListParams } from "../hooks/useListParams";
import { useNetwork } from "../hooks/useNetwork";
import { DELIVERY_STATUS, formatDistance, formatDuration, formatNumber } from "../utils/format";
import { canDispatch } from "../utils/permissions";

const FILTERS = [["", "All"], ...Object.entries(DELIVERY_STATUS)];

function PathSummary({ delivery }) {
  if (delivery.totalCost === null) return <span className="is-blocked">No open route</span>;
  const between = delivery.optimizedPath.slice(1, -1).map((hub) => hub.city);
  return between.length ? `via ${between.join(", ")}` : "Direct";
}

export default function DeliveriesPage() {
  const { user } = useAuth();
  const { revision } = useLive();
  const network = useNetwork();
  const { page, status, search, open, update } = useListParams();
  const query = { page, limit: 15, status, search };
  const { data, error, loading, reload } = useApi(() => fetchDeliveries(query), JSON.stringify({ ...query, revision }));
  const [creating, setCreating] = useState(false);

  const columns = [
    {
      header: "Delivery",
      cell: (delivery) => (
        <button type="button" className="link-button" onClick={() => update({ open: delivery._id })}>{delivery.reference}</button>
      )
    },
    { header: "Trip", cell: (delivery) => <strong>{delivery.sourceHub?.city} to {delivery.destinationHub?.city}</strong> },
    { header: "Route", cell: (delivery) => <PathSummary delivery={delivery} /> },
    { header: "Goods", cell: (delivery) => delivery.description || "–" },
    { header: "Status", cell: (delivery) => <DeliveryTag status={delivery.status} /> },
    { header: "Distance", numeric: true, cell: (delivery) => (delivery.totalDistance === null ? "–" : formatDistance(delivery.totalDistance)) },
    { header: "Drive time", numeric: true, cell: (delivery) => (delivery.totalTravelTime === null ? "–" : formatDuration(delivery.totalTravelTime)) },
    { header: "Cost", numeric: true, cell: (delivery) => (delivery.totalCost === null ? "–" : formatNumber(delivery.totalCost)) }
  ];

  return (
    <>
      <PageHeader title="Deliveries">
        {canDispatch(user) && <Button variant="primary" onClick={() => setCreating(true)}>Create delivery</Button>}
      </PageHeader>
      <ListToolbar options={FILTERS} value={status} onFilter={(value) => update({ status: value })}
        search={search} onSearch={(value) => update({ search: value })} searchLabel="Search by reference" />
      <DataTable caption="Deliveries" columns={columns} rows={data?.data} loading={loading} error={error} onRetry={reload}
        empty={{ title: "No deliveries here", children: <p>{status || search ? "Try another filter or reference." : "Create one to plan its route."}</p> }} />
      <Pagination pagination={data?.pagination} noun="delivery" nouns="deliveries" onPage={(next) => update({ page: next })} />

      {creating && (
        <DeliveryForm hubs={network.hubs} onClose={() => setCreating(false)}
          onSaved={(delivery) => { setCreating(false); reload(); update({ open: delivery._id }); }} />
      )}
      {open && <DeliveryDetail key={open} id={open} network={network} onClose={() => update({ open: "" })} />}
    </>
  );
}
