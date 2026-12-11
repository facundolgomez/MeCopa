import { createClient, type User } from "npm:@supabase/supabase-js@2";

/** Cliente con la service role key: solo existe del lado del servidor. */
export const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

export const IMAGE_BUCKET = "plan-images";

/** Devuelve el usuario dueño del JWT del header Authorization, o null. */
export async function getUserFromRequest(req: Request): Promise<User | null> {
  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}
