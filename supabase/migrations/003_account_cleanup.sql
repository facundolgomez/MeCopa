-- =====================================================================
-- MeCopa · 003_account_cleanup.sql
-- 1) Al borrar un usuario de auth.users se borra todo lo suyo (cascade).
-- 2) Limpia nombres que quedaron guardados como mail.
-- =====================================================================

begin;

-- 1) Foreign keys a auth.users con on delete cascade (idempotente)
alter table public.plans drop constraint if exists plans_creator_id_fkey;
alter table public.plans add constraint plans_creator_id_fkey
  foreign key (creator_id) references auth.users (id) on delete cascade;

alter table public.participants drop constraint if exists participants_user_id_fkey;
alter table public.participants add constraint participants_user_id_fkey
  foreign key (user_id) references auth.users (id) on delete cascade;

-- 2) Antes, si alguien no tenía nombre en Google, se guardaba su mail
update public.plans set creator_name = 'Anónimo' where creator_name like '%@%';
update public.participants set display_name = 'Anónimo' where display_name like '%@%';

commit;
