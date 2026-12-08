export default function StatusBadge({ status }) {
  const normalized = (status || '').toLowerCase();
  const cls =
    normalized === 'accepted' || normalized === 'active' || normalized === 'open'
      ? 'badge badge-accepted'
      : normalized === 'rejected' || normalized === 'inactive'
      ? 'badge badge-rejected'
      : 'badge badge-pending';

  return <span className={cls}>{status}</span>;
}
