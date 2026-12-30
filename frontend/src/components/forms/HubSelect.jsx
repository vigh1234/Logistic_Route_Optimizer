export default function HubSelect({ hubs, placeholder = "Choose a hub", ...rest }) {
  return (
    <select {...rest}>
      <option value="">{hubs ? placeholder : "Loading hubs…"}</option>
      {hubs?.map((hub) => (
        <option key={hub._id} value={hub._id}>
          {hub.city} ({hub.name}){hub.status === "inactive" ? ", inactive" : ""}
        </option>
      ))}
    </select>
  );
}
