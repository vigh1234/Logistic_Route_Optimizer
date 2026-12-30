import { useState } from "react";
import { fetchUsers, updateUserRole } from "../api/authApi";
import DataTable from "../components/common/DataTable";
import Pagination from "../components/common/Pagination";
import PageHeader from "../components/layout/PageHeader";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useApi } from "../hooks/useApi";
import { useListParams } from "../hooks/useListParams";
import { formatDateTime } from "../utils/format";
import { ROLES } from "../utils/permissions";

export default function TeamPage() {
  const { user } = useAuth();
  const toast = useToast();
  const { page, update } = useListParams();
  const { data, error, loading, reload } = useApi(() => fetchUsers({ page, limit: 20 }), `users:${page}`);
  const [saving, setSaving] = useState(null);

  async function changeRole(person, role) {
    setSaving(person._id);
    try {
      await updateUserRole(person._id, role);
      toast(`${person.name} is now ${role === "admin" ? "an" : "a"} ${ROLES[role].label.toLowerCase()}`);
    } catch (caught) {
      toast(caught.message, "warn");
    }
    setSaving(null);
    reload();
  }

  const columns = [
    { header: "Name", cell: (person) => <strong>{person.name}{person._id === user._id && " (you)"}</strong> },
    { header: "Email", cell: (person) => person.email },
    {
      header: "Role",
      cell: (person) => (
        <select aria-label={`Role for ${person.name}`} value={person.role} disabled={person._id === user._id || saving === person._id}
          onChange={(event) => changeRole(person, event.target.value)}>
          {Object.entries(ROLES).map(([role, { label }]) => <option key={role} value={role}>{label}</option>)}
        </select>
      )
    },
    { header: "What they can do", cell: (person) => ROLES[person.role].summary },
    { header: "Joined", cell: (person) => formatDateTime(person.createdAt) }
  ];

  return (
    <>
      <PageHeader title="Team" />
      <p className="lede">People join by creating an account. They start as viewers until you change their role here.</p>
      <DataTable caption="Team members" columns={columns} rows={data?.data} loading={loading} error={error} onRetry={reload} empty={{ title: "No one has joined yet" }} />
      <Pagination pagination={data?.pagination} noun="person" nouns="people" onPage={(next) => update({ page: next })} />
    </>
  );
}
