import { useState } from "react";
import { deleteHub, fetchHubs } from "../api/hubsApi";
import Button from "../components/common/Button";
import ConfirmModal from "../components/common/ConfirmModal";
import DataTable from "../components/common/DataTable";
import ListToolbar from "../components/common/ListToolbar";
import Pagination from "../components/common/Pagination";
import { Tag } from "../components/common/Tag";
import HubForm from "../components/forms/HubForm";
import PageHeader from "../components/layout/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useLive } from "../context/LiveContext";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";
import { useListParams } from "../hooks/useListParams";
import { isAdmin } from "../utils/permissions";

const FILTERS = [["", "All"], ["active", "Active"], ["inactive", "Inactive"]];

export default function HubsPage() {
  const { user } = useAuth();
  const { revision } = useLive();
  const toast = useToast();
  const { page, status, search, update } = useListParams();
  const query = { page, limit: 15, status, search };
  const { data, error, loading, reload } = useApi(() => fetchHubs(query), JSON.stringify({ ...query, revision }));
  const [dialog, setDialog] = useState(null); // { type: "edit" | "delete", hub }

  const close = () => setDialog(null);
  const saved = () => { close(); reload(); };
  const columns = [
    { header: "City", cell: (hub) => <strong>{hub.city}</strong> },
    { header: "Hub", cell: (hub) => hub.name },
    { header: "Status", cell: (hub) => <Tag tone={hub.status}>{hub.status === "active" ? "Active" : "Inactive"}</Tag> },
    { header: "Latitude", numeric: true, cell: (hub) => hub.location?.latitude ?? "–" },
    { header: "Longitude", numeric: true, cell: (hub) => hub.location?.longitude ?? "–" },
    {
      header: "Actions", actions: true, hidden: !isAdmin(user),
      cell: (hub) => (
        <>
          <Button size="small" aria-label={`Edit ${hub.city}`} onClick={() => setDialog({ type: "edit", hub })}>Edit</Button>
          <Button size="small" variant="quiet" aria-label={`Delete ${hub.city}`} onClick={() => setDialog({ type: "delete", hub })}>Delete</Button>
        </>
      )
    }
  ];

  return (
    <>
      <PageHeader title="Hubs">
        {isAdmin(user) && <Button variant="primary" onClick={() => setDialog({ type: "edit" })}>Add hub</Button>}
      </PageHeader>
      <ListToolbar options={FILTERS} value={status} onFilter={(value) => update({ status: value })}
        search={search} onSearch={(value) => update({ search: value })} searchLabel="Search by city or hub" />
      <DataTable caption="Hubs" columns={columns} rows={data?.data} loading={loading} error={error} onRetry={reload}
        empty={status || search ? { title: "No hubs match", children: <p>Try another filter or name.</p> }
          : { title: "No hubs yet", children: <p>{isAdmin(user) ? "Add at least two hubs, then join them with a road." : "An admin needs to add hubs first."}</p> }} />
      <Pagination pagination={data?.pagination} noun="hub" onPage={(next) => update({ page: next })} />

      {dialog?.type === "edit" && <HubForm hub={dialog.hub} onClose={close} onSaved={saved} />}
      {dialog?.type === "delete" && (
        <ConfirmModal title={`Delete ${dialog.hub.city} hub?`} confirmLabel="Delete hub" cancelLabel="Keep hub" onClose={close}
          onConfirm={async () => { await deleteHub(dialog.hub._id); toast("Hub deleted"); saved(); }}>
          This can’t be undone. A hub that still has roads or open deliveries can’t be deleted.
        </ConfirmModal>
      )}
    </>
  );
}
