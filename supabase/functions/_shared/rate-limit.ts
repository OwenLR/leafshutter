import { admin } from "./admin.ts";

const ONE_HOUR_MS = 60 * 60 * 1000;

export type RequestLogTable = "scan_requests" | "care_requests";

export async function isOverHourlyLimit(
  table: RequestLogTable,
  userId: string,
  limit: number,
): Promise<boolean> {
  const since = new Date(Date.now() - ONE_HOUR_MS).toISOString();
  const { count, error } = await admin
    .from(table)
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", since);
  if (error) throw error;
  return (count ?? 0) >= limit;
}

export async function logRequest(table: RequestLogTable, userId: string): Promise<void> {
  const { error } = await admin.from(table).insert({ user_id: userId });
  if (error) throw error;
}