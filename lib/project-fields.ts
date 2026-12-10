export const PROJECT_STATUSES = ["active", "soon", "wip", "offline"];

export function cleanUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const v = value.trim();
  if (!v) return null;
  try {
    const u = new URL(v);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export function cleanStatus(value: unknown): string {
  return typeof value === "string" && PROJECT_STATUSES.includes(value) ? value : "active";
}