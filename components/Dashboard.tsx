"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase";
import { PARTICIPANT_COLUMNS, type Gender, type NewContacts, type NewPlan, type Participant, type Plan, type PlanContacts } from "@/lib/types";
import { displayName } from "@/lib/user";
import { todayISO, weekdayOf } from "@/lib/dates";
import Header from "./Header";
import PlanCard from "./PlanCard";
import PlanFormModal from "./PlanFormModal";
import GenderModal from "./GenderModal";
import ConfirmModal from "./ConfirmModal";
import Filters, { EMPTY_FILTERS, type FilterState } from "./Filters";
import { useToast } from "./Toast";

const IMAGE_BUCKET = "plan-images";

/** Traduce los errores de la base a mensajes claros */
function dbErrorMessage(error: { code?: string; message: string }): string {
  if (error.code === "23505") return "Ya estás en este plan.";
  if (error.code === "P0001") return error.message; // mensajes de los triggers (cupo, género)
  if (error.code === "42501") return "No tenés permiso para hacer eso.";
  return "Algo salió mal. Probá de nuevo.";
}

export default function Dashboard() {
  const supabase = getSupabase();
  const toast = useToast();

  const [user, setUser] = useState<User | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [contacts, setContacts] = useState<Record<string, PlanContacts>>({});
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [genderFor, setGenderFor] = useState<Plan | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Plan | null>(null);
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);

  const addParticipant = useCallback((row: Participant) => {
    setParticipants((prev) => (prev.some((p) => p.id === row.id) ? prev : [...prev, row]));
  }, []);

  // ---------- Sesión ----------
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    if (new URLSearchParams(window.location.search).get("login") === "error") {
      toast("No pudimos iniciar sesión. Probá de nuevo.", "error");
      window.history.replaceState(null, "", "/");
    }
    return () => sub.subscription.unsubscribe();
  }, [supabase, toast]);

  const login = useCallback(() => {
    supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  }, [supabase]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
  }, [supabase]);

  // Los contactos son del usuario logueado: al cambiar de usuario se descartan
  const userId = user?.id ?? null;
  useEffect(() => {
    setContacts({});
  }, [userId]);

  // ---------- Datos ----------
  const load = useCallback(async () => {
    const today = todayISO();
    const { data: planRows, error } = await supabase
      .from("plans")
      .select("*")
      .gte("event_date", today)
      .order("event_date")
      .order("event_time");
    if (error) {
      toast("No pudimos cargar los planes.", "error");
      setLoading(false);
      return;
    }
    const ids = (planRows ?? []).map((p: Plan) => p.id);
    const { data: partRows } = ids.length
      ? await supabase.from("participants").select(PARTICIPANT_COLUMNS).in("plan_id", ids)
      : { data: [] };
    setPlans(planRows ?? []);
    setParticipants(partRows ?? []);
    setLoading(false);
  }, [supabase, toast]);

  useEffect(() => {
    load();
  }, [load]);

  // ---------- Realtime ----------
  useEffect(() => {
    const channel = supabase
      .channel("mecopa-live")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "plans" }, (payload) => {
        const plan = payload.new as Plan;
        if (plan.event_date < todayISO()) return;
        setPlans((prev) => (prev.some((p) => p.id === plan.id) ? prev : [...prev, plan]));
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "plans" }, (payload) => {
        // Por ejemplo, contact_types se completa después de crear el plan
        const plan = payload.new as Plan;
        setPlans((prev) => prev.map((p) => (p.id === plan.id ? { ...p, ...plan } : p)));
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "plans" }, (payload) => {
        const id = (payload.old as { id: string }).id;
        setPlans((prev) => prev.filter((p) => p.id !== id));
        setParticipants((prev) => prev.filter((p) => p.plan_id !== id));
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "participants" }, (payload) => {
        const { id, plan_id, user_id, display_name, created_at } = payload.new as Participant;
        addParticipant({ id, plan_id, user_id, display_name, created_at });
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "participants" }, (payload) => {
        // Con RLS, el DELETE solo trae el id
        const id = (payload.old as { id: string }).id;
        setParticipants((prev) => prev.filter((p) => p.id !== id));
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, addParticipant]);

  const participantsByPlan = useMemo(() => {
    const map: Record<string, Participant[]> = {};
    for (const p of participants) (map[p.plan_id] ??= []).push(p);
    return map;
  }, [participants]);

  // ---------- Contactos: solo de los planes en los que el usuario está adentro ----------
  const myPlanIdsKey = useMemo(
    () =>
      userId
        ? participants
            .filter((p) => p.user_id === userId)
            .map((p) => p.plan_id)
            .sort()
            .join(",")
        : "",
    [participants, userId]
  );

  useEffect(() => {
    const missing = myPlanIdsKey.split(",").filter((id) => id && !contacts[id]);
    if (missing.length === 0) return;
    let cancelled = false;
    supabase
      .from("plan_contacts")
      .select("plan_id, whatsapp_group_link, whatsapp_number, instagram_user")
      .in("plan_id", missing)
      .then(({ data }) => {
        if (cancelled || !data?.length) return;
        setContacts((prev) => ({ ...prev, ...Object.fromEntries(data.map((c) => [c.plan_id, c as PlanContacts])) }));
      });
    return () => {
      cancelled = true;
    };
  }, [myPlanIdsKey, contacts, supabase]);

  // Vigentes, ordenados por fecha y hora, completos al final
  const sortedPlans = useMemo(() => {
    const today = todayISO();
    const isFull = (p: Plan) => p.capacity !== null && (participantsByPlan[p.id]?.length ?? 0) >= p.capacity;
    return plans
      .filter((p) => p.event_date >= today)
      .sort((a, b) => {
        const fa = isFull(a) ? 1 : 0;
        const fb = isFull(b) ? 1 : 0;
        if (fa !== fb) return fa - fb;
        return (a.event_date + a.event_time).localeCompare(b.event_date + b.event_time);
      });
  }, [plans, participantsByPlan]);

  // Filtros en el frontend sobre la lista ya cargada
  const visiblePlans = useMemo(() => {
    const isFull = (p: Plan) => p.capacity !== null && (participantsByPlan[p.id]?.length ?? 0) >= p.capacity;
    return sortedPlans.filter((p) => {
      if (filters.day !== "all" && weekdayOf(p.event_date) !== filters.day) return false;
      if (filters.tag && !p.tags.includes(filters.tag)) return false;
      if (filters.zone && p.zone !== filters.zone) return false;
      if (filters.status === "open" && isFull(p)) return false;
      if (filters.status === "full" && !isFull(p)) return false;
      if (filters.who === "any" && p.allowed_gender !== null) return false;
      if ((filters.who === "female" || filters.who === "male") && p.allowed_gender !== filters.who) return false;
      return true;
    });
  }, [sortedPlans, filters, participantsByPlan]);

  // ---------- Acciones ----------
  function openForm() {
    if (!user) return login();
    setShowForm(true);
  }

  async function createPlan(newPlan: NewPlan, newContacts: NewContacts, image: File | null): Promise<string | null> {
    if (!user) return "Iniciá sesión para publicar.";

    // 1) Subimos la foto (si hay) a plan-images/<user_id>/<archivo>
    let imagePath: string | null = null;
    if (image) {
      const ext = image.type.split("/")[1] === "jpeg" ? "jpg" : image.type.split("/")[1];
      imagePath = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from(IMAGE_BUCKET)
        .upload(imagePath, image, { contentType: image.type });
      if (upErr) return "No pudimos subir la foto. Probá con otra o publicá sin foto.";
      newPlan.image_url = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(imagePath).data.publicUrl;
    }

    // 2) Creamos el plan y después sus contactos (tabla aparte, protegida)
    const fail = async () => {
      if (imagePath) await supabase.storage.from(IMAGE_BUCKET).remove([imagePath]);
      return "No pudimos publicar el plan. Revisá los datos y probá de nuevo.";
    };
    const { data: created, error } = await supabase.from("plans").insert(newPlan).select("id").single();
    if (error || !created) return fail();
    const { error: contactErr } = await supabase.from("plan_contacts").insert({ plan_id: created.id, ...newContacts });
    if (contactErr) {
      await supabase.from("plans").delete().eq("id", created.id);
      return fail();
    }
    setShowForm(false);
    toast("Plan publicado");
    await load();
    return null;
  }

  async function deletePlan() {
    const plan = toDelete;
    setToDelete(null);
    if (!plan) return;
    setBusyId(plan.id);
    const { error } = await supabase.from("plans").delete().eq("id", plan.id);
    setBusyId(null);
    if (error) return toast(dbErrorMessage(error), "error");
    setPlans((prev) => prev.filter((p) => p.id !== plan.id));
    setParticipants((prev) => prev.filter((p) => p.plan_id !== plan.id));
    toast("Plan borrado");
    // Limpiamos la foto del Storage (si falla, no pasa nada)
    const path = plan.image_url?.split(`/${IMAGE_BUCKET}/`)[1];
    if (path) supabase.storage.from(IMAGE_BUCKET).remove([decodeURIComponent(path)]);
  }

  const userGender = (user?.user_metadata?.gender as Gender | undefined) ?? null;

  function join(plan: Plan) {
    if (!user) return login();
    // Primera vez en un plan con restricción: preguntamos el género
    if (plan.allowed_gender && !userGender) return setGenderFor(plan);
    insertParticipant(plan, userGender);
  }

  async function pickGender(gender: Gender) {
    const plan = genderFor;
    setGenderFor(null);
    const { data, error } = await supabase.auth.updateUser({ data: { gender } });
    if (error) return toast("No pudimos guardar tu respuesta.", "error");
    setUser(data.user);
    if (!plan) return;
    if (plan.allowed_gender && plan.allowed_gender !== gender) {
      return toast(plan.allowed_gender === "female" ? "Este plan es solo para chicas." : "Este plan es solo para chicos.", "error");
    }
    insertParticipant(plan, gender);
  }

  async function insertParticipant(plan: Plan, gender: Gender | null) {
    if (!user) return;
    setBusyId(plan.id);
    const { data, error } = await supabase
      .from("participants")
      .insert({
        plan_id: plan.id,
        display_name: displayName(user),
        gender,
      })
      .select(PARTICIPANT_COLUMNS)
      .single();
    setBusyId(null);
    if (error) return toast(dbErrorMessage(error), "error");
    addParticipant(data as Participant); // dispara la carga de los contactos del plan
    toast("¡Ya estás adentro!");
  }

  async function leave(plan: Plan) {
    if (!user) return;
    setBusyId(plan.id);
    const { error } = await supabase.from("participants").delete().eq("plan_id", plan.id).eq("user_id", user.id);
    setBusyId(null);
    if (error) return toast("No pudimos bajarte del plan. Probá de nuevo.", "error");
    setParticipants((prev) => prev.filter((p) => !(p.plan_id === plan.id && p.user_id === user.id)));
    toast("Te bajaste del plan");
  }

  async function deleteAccount() {
    setConfirmDeleteAccount(false);
    const { error } = await supabase.functions.invoke("delete-account", { method: "POST" });
    if (error) return toast("No pudimos eliminar tu cuenta. Probá de nuevo.", "error");
    await supabase.auth.signOut({ scope: "local" });
    setUser(null);
    toast("Listo, eliminamos tu cuenta.");
    await load();
  }

  return (
    <div className="min-h-dvh">
      <Header
        user={user}
        onPublish={openForm}
        onLogin={login}
        onLogout={logout}
        onDeleteAccount={() => setConfirmDeleteAccount(true)}
      />

      <main className="mx-auto max-w-6xl px-4 pb-16 pt-4">
        <div className="mb-5">
          <Filters value={filters} onChange={setFilters} />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-surface" />
            ))}
          </div>
        ) : sortedPlans.length === 0 ? (
          <EmptyState onPublish={openForm} />
        ) : visiblePlans.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-lg font-bold">No hay planes con esos filtros.</p>
            <button onClick={() => setFilters(EMPTY_FILTERS)} className="mt-3 text-sm font-semibold text-accent">
              Ver todos los planes
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visiblePlans.map((plan) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                participants={participantsByPlan[plan.id] ?? []}
                contacts={contacts[plan.id]}
                userId={user?.id ?? null}
                userGender={userGender}
                busy={busyId === plan.id}
                onJoin={join}
                onLeave={leave}
                onDelete={setToDelete}
              />
            ))}
          </div>
        )}
      </main>

      {showForm && user && (
        <PlanFormModal
          creatorName={displayName(user)}
          creatorAvatarUrl={(user.user_metadata?.avatar_url as string) ?? null}
          onClose={() => setShowForm(false)}
          onSubmit={createPlan}
        />
      )}

      {toDelete && (
        <ConfirmModal
          title="¿Borrar el plan?"
          message={`"${toDelete.title}" desaparece para todos, junto con los que se sumaron. No se puede deshacer.`}
          confirmLabel="Borrar"
          onConfirm={deletePlan}
          onClose={() => setToDelete(null)}
        />
      )}
      {confirmDeleteAccount && (
        <ConfirmModal
          title="¿Eliminar tu cuenta?"
          message="Se borran tus planes (con sus fotos), tus participaciones y tu usuario. No se puede deshacer."
          confirmLabel="Eliminar"
          onConfirm={deleteAccount}
          onClose={() => setConfirmDeleteAccount(false)}
        />
      )}
      {genderFor && <GenderModal onPick={pickGender} onClose={() => setGenderFor(null)} />}
    </div>
  );
}

function EmptyState({ onPublish }: { onPublish: () => void }) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center py-20 text-center">
      <div className="mb-4 text-5xl">🌅</div>
      <p className="font-display text-xl font-bold">Todavía no hay planes para este finde. ¿Arrancás vos?</p>
      <button
        onClick={onPublish}
        className="mt-6 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition hover:bg-accent-hover"
      >
        Publicar plan
      </button>
    </div>
  );
}
