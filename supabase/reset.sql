-- =====================================================================
-- MeCopa · reset.sql (para la demo)
-- Saca a todos los que se sumaron, menos a los creadores de cada plan.
-- Así se liberan los cupos si la gente los llenó probando la app.
-- =====================================================================

delete from participants p
using plans pl
where p.plan_id = pl.id
  and p.user_id <> pl.creator_id;
