// Borra la cuenta del usuario que llama: fotos de Storage y usuario de auth.users.
// Planes, contactos y participaciones se borran solos por on delete cascade.
import { corsHeaders, json } from "../_shared/cors.ts";
import { admin, getUserFromRequest, IMAGE_BUCKET } from "../_shared/supabase.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Método no permitido." }, 405);

  const user = await getUserFromRequest(req);
  if (!user) return json({ error: "Iniciá sesión de nuevo." }, 401);

  // 1) Fotos: todo lo que está en plan-images/<user_id>/
  const { data: files, error: listError } = await admin.storage
    .from(IMAGE_BUCKET)
    .list(user.id, { limit: 1000 });
  if (listError) {
    console.error("delete-account: list", user.id, listError.message);
    return json({ error: "No pudimos eliminar tu cuenta. Probá de nuevo." }, 500);
  }
  if (files && files.length > 0) {
    const paths = files.map((f) => `${user.id}/${f.name}`);
    const { error: removeError } = await admin.storage.from(IMAGE_BUCKET).remove(paths);
    if (removeError) {
      console.error("delete-account: remove", user.id, removeError.message);
      return json({ error: "No pudimos eliminar tu cuenta. Probá de nuevo." }, 500);
    }
  }

  // 2) Usuario (cascade: plans -> plan_contacts / participants, y sus participaciones)
  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  if (deleteError) {
    console.error("delete-account: deleteUser", user.id, deleteError.message);
    return json({ error: "No pudimos eliminar tu cuenta. Probá de nuevo." }, 500);
  }

  console.log("delete-account: ok", user.id);
  return json({ ok: true });
});
