# MeCopa

Armá tu finde en Rosario.

MeCopa es una web app, pensada primero para celular, para publicar planes del fin de semana en Rosario y sumarse a los de otros con un toque. El finde arranca el jueves: un fútbol, una cena, el cine, un club de lectura. Al sumarte ves el contacto de quien organiza (grupo de WhatsApp, WhatsApp o Instagram) y coordinan por ahí.

App: https://me-copa.vercel.app

## Funcionalidades

- Dashboard público con los planes de jueves a domingo, de hoy en adelante, ordenados por fecha y hora.
- Login con Google, que se pide recién al publicar o al sumarse.
- Publicar un plan con título, día, hora, zona y contacto. También se puede agregar descripción, categorías, cupo, quién puede sumarse y una foto.
- Sumarse con "¡Me copa!" y bajarse con "Me bajo". El contacto del organizador se muestra solo a quienes se suman.
- Cupo y restricción de género validados en la base de datos.
- Contador de participantes y lista de planes que se actualizan en vivo.
- Filtros por día, categoría, zona, estado (con lugar o completos) y quién puede sumarse.
- El creador puede borrar su plan.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Supabase:
  - Auth con Google
  - Database (Postgres con RLS y triggers)
  - Realtime
  - Storage (fotos de los planes)
- Deploy en Vercel

## Correrlo localmente

1. Instalá las dependencias:

   ```bash
   npm install
   ```

2. Creá un archivo `.env.local` (podés copiar `.env.local.example`) con los datos de tu proyecto de Supabase:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

3. En el SQL Editor de Supabase, ejecutá `supabase/schema.sql`. Crea:
   - las tablas, triggers y políticas RLS;
   - el bucket `plan-images`;
   - la publicación de Realtime.

4. Activá el proveedor Google en Authentication → Providers. Después, en Authentication → URL Configuration, agregá `http://localhost:3000/**` a las Redirect URLs.

5. Cargá los datos de prueba:
   1. Iniciá sesión una vez en la app para que exista tu usuario.
   2. En `supabase/seed.sql`, poné tu id de usuario (Authentication → Users) y tus datos de contacto.
   3. Ejecutá `supabase/seed.sql` en el SQL Editor.

6. Levantá el servidor de desarrollo y abrí http://localhost:3000:

   ```bash
   npm run dev
   ```

Para la demo, `supabase/reset.sql` saca a todos los que se sumaron a los planes, menos a los creadores, y así se liberan los cupos.
