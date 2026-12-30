import { DELIVERY_STATUS, roadCondition } from "../../utils/format";

export function Tag({ tone, children }) {
  return <span className={`tag tag--${tone}`}>{children}</span>;
}
export function ConditionTag({ road }) {
  const { key, label } = roadCondition(road);
  return <Tag tone={key}>{label}</Tag>;
}
export function DeliveryTag({ status }) {
  return <Tag tone={status}>{DELIVERY_STATUS[status]}</Tag>;
}
