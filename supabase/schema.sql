-- =====================================================================
-- MeCopa · schema.sql
-- Pegalo entero en el SQL Editor de Supabase y ejecutalo una sola vez.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------

create table if not exists public.plans (
  id                  uuid primary key default gen_random_uuid(),
  creator_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  creator_name        text not null,
  creator_avatar_url  text null,
  title               text not null check (char_length(title) between 1 and 80),
  description         text null check (description is null or char_length(description) <= 300),
  tags                text[] not null default '{}',
  zone                text not null,
  event_date          date not null,
  event_time          time not null,
  capacity            int null check (capacity between 2 and 50),
  allowed_gender      text null check (allowed_gender in ('female', 'male')),
  whatsapp_group_link text null check (whatsapp_group_link is null or whatsapp_group_link like 'https://chat.whatsapp.com/%'),
  whatsapp_number     text null check (whatsapp_number is null or whatsapp_number ~ '^[0-9]{8,15}$'),
  instagram_user      text null check (instagram_user is null or instagram_user !~ '^@'),
  image_url           text null,
  created_at          timestamptz not null default now(),
  constraint plans_contact_required check (
    whatsapp_group_link is not null or whatsapp_number is not null or instagram_user is not null
  )
);

create table if not exists public.participants (
  id           uuid primary key default gen_random_uuid(),
  plan_id      uuid not null references public.plans (id) on delete cascade,
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  display_name text not null,
  gender       text null check (gender in ('female', 'male', 'other')),
  created_at   timestamptz not null default now(),
  constraint participants_plan_user_unique unique (plan_id, user_id)
);

create index if not exists plans_event_date_idx on public.plans (event_date, event_time);
create index if not exists participants_plan_id_idx on public.participants (plan_id);

-- ---------------------------------------------------------------------
-- Trigger: el creador es el primer participante
-- ---------------------------------------------------------------------

create or replace function public.add_creator_as_participant()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_gender text;
begin
  select u.raw_user_meta_data ->> 'gender' into v_gender
  from auth.users u where u.id = new.creator_id;

  if v_gender not in ('female', 'male', 'other') then
    v_gender := null;
  end if;

  insert into public.participants (plan_id, user_id, display_name, gender)
  values (new.id, new.creator_id, new.creator_name, v_gender);

  return new;
end;
$$;

drop trigger if exists on_plan_created on public.plans;
create trigger on_plan_created
  after insert on public.plans
  for each row execute function public.add_creator_as_participant();

-- ---------------------------------------------------------------------
-- Trigger: validar cupo y género antes de sumarse
-- ---------------------------------------------------------------------

create or replace function public.check_participant_allowed()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_plan  public.plans%rowtype;
  v_count int;
begin
  -- Bloquea la fila del plan para que dos personas no tomen el último lugar a la vez
  select * into v_plan from public.plans where id = new.plan_id for update;

  if not found then
    raise exception 'El plan ya no existe.' using errcode = 'P0001';
  end if;

  -- El creador siempre entra (lo inserta el trigger de plans)
  if new.user_id = v_plan.creator_id then
    return new;
  end if;

  if v_plan.capacity is not null then
    select count(*) into v_count from public.participants where plan_id = new.plan_id;
    if v_count >= v_plan.capacity then
      raise exception 'Este plan ya está completo.' using errcode = 'P0001';
    end if;
  end if;

  if v_plan.allowed_gender is not null
     and (new.gender is null or new.gender <> v_plan.allowed_gender) then
    if v_plan.allowed_gender = 'female' then
      raise exception 'Este plan es solo para chicas.' using errcode = 'P0001';
    else
      raise exception 'Este plan es solo para chicos.' using errcode = 'P0001';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists before_participant_insert on public.participants;
create trigger before_participant_insert
  before insert on public.participants
  for each row execute function public.check_participant_allowed();

-- ---------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------

alter table public.plans enable row level security;
alter table public.participants enable row level security;

drop policy if exists "plans_select_all" on public.plans;
create policy "plans_select_all" on public.plans
  for select to anon, authenticated using (true);

drop policy if exists "plans_insert_own" on public.plans;
create policy "plans_insert_own" on public.plans
  for insert to authenticated with check (creator_id = auth.uid());

drop policy if exists "plans_delete_own" on public.plans;
create policy "plans_delete_own" on public.plans
  for delete to authenticated using (creator_id = auth.uid());

drop policy if exists "participants_select_all" on public.participants;
create policy "participants_select_all" on public.participants
  for select to anon, authenticated using (true);

drop policy if exists "participants_insert_own" on public.participants;
create policy "participants_insert_own" on public.participants
  for insert to authenticated with check (user_id = auth.uid());

-- Cada uno se baja solo; el creador no puede bajarse de su propio plan (lo borra)
drop policy if exists "participants_delete_own" on public.participants;
create policy "participants_delete_own" on public.participants
  for delete to authenticated using (
    user_id = auth.uid()
    and not exists (
      select 1 from public.plans p
      where p.id = participants.plan_id and p.creator_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------
-- Storage: bucket público plan-images (<user_id>/<archivo>)
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('plan-images', 'plan-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "plan_images_read" on storage.objects;
create policy "plan_images_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'plan-images');

drop policy if exists "plan_images_upload_own" on storage.objects;
create policy "plan_images_upload_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'plan-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "plan_images_delete_own" on storage.objects;
create policy "plan_images_delete_own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'plan-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------

do $$
begin
  begin
    alter publication supabase_realtime add table public.plans;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.participants;
  exception when duplicate_object then null;
  end;
end $$;
