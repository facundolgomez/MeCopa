"use client";

import { ChevronDown } from "lucide-react";
import { TAGS, ZONES } from "@/lib/constants";

export type FilterState = {
  day: "all" | 4 | 5 | 6 | 0; // jueves=4 ... domingo=0
  tag: string; // "" = todas
  zone: string; // "" = todas
  status: "all" | "open" | "full";
  who: "all" | "any" | "female" | "male";
};

export const EMPTY_FILTERS: FilterState = { day: "all", tag: "", zone: "", status: "all", who: "all" };

const DAYS: [FilterState["day"], string][] = [
  ["all", "Todos"],
  [4, "Jueves"],
  [5, "Viernes"],
  [6, "Sábado"],
  [0, "Domingo"],
];

const chip = (on: boolean) =>
  `shrink-0 rounded-full px-3.5 py-1.5 text-sm transition whitespace-nowrap ${
    on ? "bg-ink font-semibold text-white" : "bg-surface text-ink hover:bg-line"
  }`;

export default function Filters({ value, onChange }: { value: FilterState; onChange: (f: FilterState) => void }) {
  const set = <K extends keyof FilterState>(key: K, v: FilterState[K]) => onChange({ ...value, [key]: v });
  const active = JSON.stringify(value) !== JSON.stringify(EMPTY_FILTERS);

  return (
    <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1">
      {DAYS.map(([d, label]) => (
        <button key={label} onClick={() => set("day", d)} className={chip(value.day === d)}>
          {label}
        </button>
      ))}

      <span className="mx-1 h-6 w-px shrink-0 bg-line" />

      <SelectChip label="Categoría" value={value.tag} onChange={(v) => set("tag", v)}
        options={TAGS.map((t) => [t, t])} />
      <SelectChip label="Zona" value={value.zone} onChange={(v) => set("zone", v)}
        options={ZONES.map((z) => [z, z])} />
      <SelectChip label="Estado" value={value.status === "all" ? "" : value.status}
        onChange={(v) => set("status", (v || "all") as FilterState["status"])}
        options={[["open", "Con lugar"], ["full", "Completos"]]} />
      <SelectChip label="Quién se suma" value={value.who === "all" ? "" : value.who}
        onChange={(v) => set("who", (v || "all") as FilterState["who"])}
        options={[["any", "Cualquiera"], ["female", "Solo chicas"], ["male", "Solo chicos"]]} />

      {active && (
        <button onClick={() => onChange(EMPTY_FILTERS)} className="shrink-0 px-2 text-sm font-medium text-accent">
          Limpiar
        </button>
      )}
    </div>
  );
}

/** Chip con un <select> nativo adentro: en el celu abre el selector del sistema */
function SelectChip({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: [string, string][];
  onChange: (v: string) => void;
}) {
  const current = options.find(([v]) => v === value)?.[1];
  return (
    <label className={`relative flex items-center gap-1 ${chip(!!value)}`}>
      {current ?? label}
      <ChevronDown className="h-3.5 w-3.5 opacity-60" />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        <option value="">{label}: todas</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
