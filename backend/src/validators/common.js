export function assertString(v, msg) {
  if (typeof v !== "string" || !v.trim()) throw new Error(msg);
}
export function assertIn(v, arr, msg) {
  if (!arr.includes(v)) throw new Error(msg);
}
export function parseISO(dateStr, msg = "Invalid date") {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) throw new Error(msg);
  return d;
}
