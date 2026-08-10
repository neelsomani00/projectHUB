// Escapes are not needed here the way they were in the old plain-HTML build —
// React escapes text content automatically. These are just display helpers.

export function catalogNo(n) {
  return '#' + String(n).padStart(3, '0');
}

export function fmtDate(d) {
  if (!d) return '—';
  const dt = new Date(d + 'T00:00:00');
  if (isNaN(dt)) return d;
  return dt.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}
