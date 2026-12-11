export type AllowedGender = "female" | "male";
export type Gender = AllowedGender | "other";
export type ContactType = "whatsapp_group" | "whatsapp_number" | "instagram";

export type Plan = {
  id: string;
  creator_id: string;
  creator_name: string;
  creator_avatar_url: string | null;
  title: string;
  description: string | null;
  tags: string[];
  zone: string;
  event_date: string; // YYYY-MM-DD
  event_time: string; // HH:MM:SS
  capacity: number | null;
  allowed_gender: AllowedGender | null;
  contact_types: ContactType[]; // qué contactos tiene, sin el dato
  image_url: string | null;
  created_at: string;
};

/** Fila de plan_contacts: solo la pueden leer el creador y los que se sumaron */
export type PlanContacts = {
  plan_id: string;
  whatsapp_group_link: string | null;
  whatsapp_number: string | null;
  instagram_user: string | null;
};

/** De los participantes solo se lee esto (gender no es legible desde la API) */
export type Participant = {
  id: string;
  plan_id: string;
  user_id: string;
  display_name: string;
  created_at: string;
};

export const PARTICIPANT_COLUMNS = "id, plan_id, user_id, display_name, created_at";

export type NewPlan = Omit<Plan, "id" | "creator_id" | "created_at" | "contact_types">;
export type NewContacts = Omit<PlanContacts, "plan_id">;
