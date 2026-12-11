-- =====================================================================
-- MeCopa · seed.sql (10 planes de prueba)
-- Antes de ejecutarlo, reemplazá los marcadores de abajo:
--   TU_USER_ID        -> tu id de Authentication → Users
--   TU_LINK_DE_GRUPO  -> link de un grupo de WhatsApp (https://chat.whatsapp.com/...)
--   TU_NUMERO         -> tu WhatsApp con código de país, solo números (ej. 5493411234567)
--   TU_INSTAGRAM      -> tu usuario de Instagram, sin @
-- El trigger on_plan_created te suma como primer participante de cada plan,
-- y on_plan_contacts_change completa plans.contact_types.
-- =====================================================================

do $$
declare
  v_creator uuid := 'TU_USER_ID';
  v_name    text := 'Tu nombre';
  v_group   text := 'TU_LINK_DE_GRUPO';
  v_phone   text := 'TU_NUMERO';
  v_ig      text := 'TU_INSTAGRAM';
begin
  with data (title, description, tags, zone, event_date, event_time, capacity, allowed_gender,
             whatsapp_group_link, whatsapp_number, instagram_user) as (
    values
      ('Hackatón Supabase',
       'Una tarde de código, ideas y mucho mate en el Centro. Traé la compu y las ganas de construir algo.',
       array['Juegos','Otro'], 'Centro', date '2026-12-10', time '17:00', 2, null,
       null, null, v_ig),

      ('Fútbol 5 en Fisherton',
       'Armamos picadito el viernes a la noche. Nivel tranqui, lo importante es correr un rato y pasarla bien.',
       array['Fútbol','Deporte'], 'Fisherton', date '2026-12-11', time '19:00', 10, 'male',
       v_group, null, null),

      ('Club de lectura',
       'Charla relajada sobre libros que nos voló la cabeza. Traé tu recomendación y algo rico para compartir.',
       array['Lectura'], 'Centro', date '2026-12-12', time '18:00', 6, 'female',
       v_group, null, null),

      ('Ver la final del Clausura en un bar',
       'Pantalla grande, birra fría y a sufrir la final todos juntos en Pichincha.',
       array['Fútbol','Birra'], 'Pichincha', date '2026-12-12', time '19:00', 8, null,
       v_group, null, null),

      ('Cine en el Alto Rosario',
       'Peli del sábado a la noche en el Alto Rosario. Pochoclos incluidos en el plan.',
       array['Cine'], 'Arroyito', date '2026-12-12', time '20:00', 2, null,
       null, v_phone, null),

      ('Cena para 4 en Pichincha',
       'Mesa para cuatro y buena charla en Pichincha. Elegimos el lugar entre todos.',
       array['Comida'], 'Pichincha', date '2026-12-12', time '21:00', 4, null,
       v_group, null, null),

      ('Mates y río en la Costanera',
       'Domingo de sol, mate y río. Caé cuando quieras, cuantos más mejor.',
       array['Río'], 'Costanera', date '2026-12-13', time '17:00', null, null,
       v_group, null, null),

      ('Fiesta del 25 en Lotus',
       'Arrancamos la Navidad bailando. Nos juntamos y entramos todos juntos a Lotus.',
       array['Boliche'], 'Otra', date '2026-12-25', time '22:00', 20, null,
       v_group, null, null),

      ('Torneo de truco en Puerto Norte',
       'Parejas, mazo y mucho verso. Un sábado de truco con vista al río en Puerto Norte.',
       array['Juegos'], 'Puerto Norte', date '2026-12-12', time '14:00', 12, null,
       v_group, null, null),

      ('Cruce a la isla',
       'Cruzamos a la isla a pasar el domingo. Llevá protector, agua y buena onda.',
       array['Río'], 'Islas', date '2026-12-13', time '13:00', 6, null,
       null, null, v_ig)
  ),
  inserted as (
    insert into public.plans
      (creator_id, creator_name, creator_avatar_url, title, description, tags, zone,
       event_date, event_time, capacity, allowed_gender, image_url)
    select v_creator, v_name, null, d.title, d.description, d.tags, d.zone,
           d.event_date, d.event_time, d.capacity, d.allowed_gender, null
    from data d
    returning id, title
  )
  insert into public.plan_contacts (plan_id, whatsapp_group_link, whatsapp_number, instagram_user)
  select i.id, d.whatsapp_group_link, d.whatsapp_number, d.instagram_user
  from inserted i
  join data d on d.title = i.title;
end $$;
