-- =====================================================================
-- MeCopa · seed.sql (10 planes de prueba)
-- creador: id de auth.users de Facu
-- El trigger on_plan_created te suma como primer participante de cada plan.
-- =====================================================================

do $$
declare
  v_creator uuid := 'c218173b-0b4f-4907-858e-993ab910fede';
  v_name    text := 'Facu';
begin
  insert into public.plans
    (creator_id, creator_name, creator_avatar_url, title, description, tags, zone,
     event_date, event_time, capacity, allowed_gender,
     whatsapp_group_link, whatsapp_number, instagram_user, image_url)
  values
    (v_creator, v_name, null, 'Hackatón Supabase',
     'Una tarde de código, ideas y mucho mate en el Centro. Traé la compu y las ganas de construir algo.',
     array['Juegos','Otro'], 'Centro', '2026-12-10', '17:00', 2, null,
     null, null, 'dalemesaoficial', null),

    (v_creator, v_name, null, 'Fútbol 5 en Fisherton',
     'Armamos picadito el viernes a la noche. Nivel tranqui, lo importante es correr un rato y pasarla bien.',
     array['Fútbol','Deporte'], 'Fisherton', '2026-12-11', '19:00', 10, 'male',
     'https://chat.whatsapp.com/D1QMnpvQL5CHIwIRYngug3', null, null, null),

    (v_creator, v_name, null, 'Club de lectura',
     'Charla relajada sobre libros que nos voló la cabeza. Traé tu recomendación y algo rico para compartir.',
     array['Lectura'], 'Centro', '2026-12-12', '18:00', 6, 'female',
     'https://chat.whatsapp.com/D1QMnpvQL5CHIwIRYngug3', null, null, null),

    (v_creator, v_name, null, 'Ver la final del Clausura en un bar',
     'Pantalla grande, birra fría y a sufrir la final todos juntos en Pichincha.',
     array['Fútbol','Birra'], 'Pichincha', '2026-12-12', '19:00', 8, null,
     'https://chat.whatsapp.com/D1QMnpvQL5CHIwIRYngug3', null, null, null),

    (v_creator, v_name, null, 'Cine en el Alto Rosario',
     'Peli del sábado a la noche en el Alto Rosario. Pochoclos incluidos en el plan.',
     array['Cine'], 'Arroyito', '2026-12-12', '20:00', 2, null,
     null, '5493413708391', null, null),

    (v_creator, v_name, null, 'Cena para 4 en Pichincha',
     'Mesa para cuatro y buena charla en Pichincha. Elegimos el lugar entre todos.',
     array['Comida'], 'Pichincha', '2026-12-12', '21:00', 4, null,
     'https://chat.whatsapp.com/D1QMnpvQL5CHIwIRYngug3', null, null, null),

    (v_creator, v_name, null, 'Mates y río en la Costanera',
     'Domingo de sol, mate y río. Caé cuando quieras, cuantos más mejor.',
     array['Río'], 'Costanera', '2026-12-13', '17:00', null, null,
     'https://chat.whatsapp.com/D1QMnpvQL5CHIwIRYngug3', null, null, null),

    (v_creator, v_name, null, 'Fiesta del 25 en Lotus',
     'Arrancamos la Navidad bailando. Nos juntamos y entramos todos juntos a Lotus.',
     array['Boliche'], 'Otra', '2026-12-25', '22:00', 20, null,
     'https://chat.whatsapp.com/D1QMnpvQL5CHIwIRYngug3', null, null, null),

    (v_creator, v_name, null, 'Torneo de truco en Puerto Norte',
     'Parejas, mazo y mucho verso. Un sábado de truco con vista al río en Puerto Norte.',
     array['Juegos'], 'Puerto Norte', '2026-12-12', '14:00', 12, null,
     'https://chat.whatsapp.com/D1QMnpvQL5CHIwIRYngug3', null, null, null),

    (v_creator, v_name, null, 'Cruce a la isla',
     'Cruzamos a la isla a pasar el domingo. Llevá protector, agua y buena onda.',
     array['Río'], 'Islas', '2026-12-13', '13:00', 6, null,
     null, null, 'dalemesaoficial', null);
end $$;
