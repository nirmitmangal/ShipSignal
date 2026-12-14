export function formatIsoShort(iso?: string | null): string {
  if (!iso) return 'No timestamp';
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return iso;
  return new Date(parsed).toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
}

export function formatRelativeDay(iso?: string | null): string {
  if (!iso) return 'Unknown';
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return iso;
  return new Date(parsed).toISOString().slice(0, 10);
}
