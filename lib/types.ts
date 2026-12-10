export type AllowedGender = "female" | "male";
export type Gender = AllowedGender | "other";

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
  whatsapp_group_link: string | null;
  whatsapp_number: string | null;
  instagram_user: string | null;
  image_url: string | null;
  created_at: string;
};

export type Participant = {
  id: string;
  plan_id: string;
  user_id: string;
  display_name: string;
  gender: Gender | null;
  created_at: string;
};

export type NewPlan = Omit<Plan, "id" | "creator_id" | "created_at">;
