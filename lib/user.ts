import type { User } from "@supabase/supabase-js";

/** Nombre para mostrar. Nunca usamos el mail. */
export function displayName(user: User | null): string {
  return ((user?.user_metadata?.full_name as string | undefined) ?? "").trim() || "Anónimo";
}
