-- =====================================================================
-- MeCopa · 002_private_gender.sql
-- Nadie puede leer participants.gender desde la API.
-- Se sigue pudiendo insertar (lo valida el trigger check_participant_allowed,
-- que es security definer). Cada usuario ya tiene su propio género en
-- user_metadata, que solo ve él.
-- =====================================================================

begin;

revoke select on public.participants from anon, authenticated;
grant select (id, plan_id, user_id, display_name, created_at) on public.participants to anon, authenticated;

commit;
