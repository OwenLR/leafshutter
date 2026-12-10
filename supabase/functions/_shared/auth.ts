import { admin } from "./admin.ts";

export async function getUserId(request: Request): Promise<string | null> {
  const token = request.headers.get("Authorization")?.replace("Bearer ", "");
  if (!token) return null;

  const { data, error } = await admin.auth.getUser(token);
  return error || !data.user ? null : data.user.id;
}