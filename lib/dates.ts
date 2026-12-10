// Fechas en hora local, siempre como "YYYY-MM-DD" para no pelearse con zonas horarias.

const DAY_SHORT = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const DAY_LONG = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function todayISO(): string {
  return toISODate(new Date());
}

/** Día de la semana (0 = domingo) de una fecha "YYYY-MM-DD". */
export function weekdayOf(iso: string): number {
  return parseISODate(iso).getDay();
}

/** "Sáb 12/12" */
export function shortLabel(iso: string): string {
  const d = parseISODate(iso);
  return `${DAY_SHORT[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`;
}

/** "Sábado 12/12", o "Hoy" / "Mañana" si corresponde */
export function friendlyDate(iso: string): string {
  const today = todayISO();
  const tomorrow = toISODate(new Date(Date.now() + 86400000));
  const d = parseISODate(iso);
  const base = `${DAY_LONG[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`;
  if (iso === today) return `Hoy · ${base}`;
  if (iso === tomorrow) return `Mañana · ${base}`;
  return base;
}

/** "19:00:00" -> "19:00" */
export function shortTime(t: string): string {
  return t.slice(0, 5);
}

export type WeekendOption = { iso: string; weekday: number; label: string; name: string };

/**
 * Jueves a domingo del finde actual o del próximo, sin fechas pasadas.
 * Si hoy es lunes a miércoles, el "actual" es el que viene.
 * Devuelve dos findes: el actual (lo que queda) y el próximo.
 */
export function weekendOptions(): { current: WeekendOption[]; next: WeekendOption[] } {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dow = today.getDay(); // 0 dom ... 6 sáb
  // Distancia al jueves de este finde (si hoy es vie/sáb/dom, el jueves ya pasó)
  const offsetToThursday = dow === 0 ? -3 : 4 - dow; // dom -> -3, lun -> 3, ..., sáb -> -2
  const thursday = new Date(today);
  thursday.setDate(today.getDate() + offsetToThursday);

  const build = (start: Date): WeekendOption[] =>
    [0, 1, 2, 3]
      .map((i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return d;
      })
      .filter((d) => d >= today)
      .map((d) => ({
        iso: toISODate(d),
        weekday: d.getDay(),
        label: shortLabel(toISODate(d)),
        name: DAY_LONG[d.getDay()],
      }));

  const nextThursday = new Date(thursday);
  nextThursday.setDate(thursday.getDate() + 7);
  return { current: build(thursday), next: build(nextThursday) };
}
