-- =====================================================================
-- MeCopa · 001_plan_contacts.sql
-- Los contactos salen de plans y pasan a plan_contacts, que solo leen
-- el creador y los que se sumaron. plans guarda solo el tipo de contacto.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1) Tabla nueva
-- ---------------------------------------------------------------------

create table if not exists public.plan_contacts (
  plan_id             uuid primary key references public.plans (id) on delete cascade,
  whatsapp_group_link text null check (whatsapp_group_link is null or whatsapp_group_link like 'https://chat.whatsapp.com/%'),
  whatsapp_number     text null check (whatsapp_number is null or whatsapp_number ~ '^[0-9]{8,15}$'),
  instagram_user      text null check (instagram_user is null or instagram_user !~ '^@'),
  constraint plan_contacts_required check (
    whatsapp_group_link is not null or whatsapp_number is not null or instagram_user is not null
  )
);

-- ---------------------------------------------------------------------
-- 2) Tipos de contacto visibles para todos (sin revelar el dato)
-- ---------------------------------------------------------------------

alter table public.plans
  add column if not exists contact_types text[] not null default '{}';

alter table public.plans drop constraint if exists plans_contact_types_valid;
alter table public.plans add constraint plans_contact_types_valid
  check (contact_types <@ array['whatsapp_group', 'whatsapp_number', 'instagram']::text[]);

create or replace function public.sync_contact_types()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_plan_id uuid;
begin
  if tg_op = 'DELETE' then
    v_plan_id := old.plan_id;
  else
    v_plan_id := new.plan_id;
  end if;

  update public.plans p
  set contact_types = coalesce((
    select array_remove(array[
      case when c.whatsapp_group_link is not null then 'whatsapp_group' end,
      case when c.whatsapp_number     is not null then 'whatsapp_number' end,
      case when c.instagram_user      is not null then 'instagram' end
    ], null)
    from public.plan_contacts c
    where c.plan_id = v_plan_id
  ), '{}')
  where p.id = v_plan_id;

  return null;
end;
$$;

drop trigger if exists on_plan_contacts_change on public.plan_contacts;
create trigger on_plan_contacts_change
  after insert or update or delete on public.plan_contacts
  for each row execute function public.sync_contact_types();

-- ---------------------------------------------------------------------
-- 3) Migrar los datos existentes (el trigger completa contact_types)
-- ---------------------------------------------------------------------

do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'plans' and column_name = 'whatsapp_group_link'
  ) then
    insert into public.plan_contacts (plan_id, whatsapp_group_link, whatsapp_number, instagram_user)
    select id, whatsapp_group_link, whatsapp_number, instagram_user
    from public.plans
    where whatsapp_group_link is not null or whatsapp_number is not null or instagram_user is not null
    on conflict (plan_id) do nothing;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 4) Sacar los contactos de plans
-- ---------------------------------------------------------------------

alter table public.plans drop constraint if exists plans_contact_required;
alter table public.plans drop column if exists whatsapp_group_link;
alter table public.plans drop column if exists whatsapp_number;
alter table public.plans drop column if exists instagram_user;

-- ---------------------------------------------------------------------
-- 5) RLS: leen el creador y los participantes; escribe solo el creador
-- ---------------------------------------------------------------------

alter table public.plan_contacts enable row level security;

drop policy if exists "plan_contacts_select_members" on public.plan_contacts;
create policy "plan_contacts_select_members" on public.plan_contacts
  for select to authenticated using (
    exists (select 1 from public.plans p where p.id = plan_contacts.plan_id and p.creator_id = auth.uid())
    or exists (
      select 1 from public.participants pa
      where pa.plan_id = plan_contacts.plan_id and pa.user_id = auth.uid()
    )
  );

drop policy if exists "plan_contacts_insert_creator" on public.plan_contacts;
create policy "plan_contacts_insert_creator" on public.plan_contacts
  for insert to authenticated with check (
    exists (select 1 from public.plans p where p.id = plan_contacts.plan_id and p.creator_id = auth.uid())
  );

drop policy if exists "plan_contacts_update_creator" on public.plan_contacts;
create policy "plan_contacts_update_creator" on public.plan_contacts
  for update to authenticated
  using (exists (select 1 from public.plans p where p.id = plan_contacts.plan_id and p.creator_id = auth.uid()))
  with check (exists (select 1 from public.plans p where p.id = plan_contacts.plan_id and p.creator_id = auth.uid()));

drop policy if exists "plan_contacts_delete_creator" on public.plan_contacts;
create policy "plan_contacts_delete_creator" on public.plan_contacts
  for delete to authenticated using (
    exists (select 1 from public.plans p where p.id = plan_contacts.plan_id and p.creator_id = auth.uid())
  );

-- Los anónimos no tocan esta tabla
revoke all on public.plan_contacts from anon;

commit;
