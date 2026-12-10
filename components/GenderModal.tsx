"use client";

import { X } from "lucide-react";
import type { Gender } from "@/lib/types";

const OPTIONS: [Gender, string][] = [
  ["female", "Chica"],
  ["male", "Chico"],
  ["other", "Otro"],
];

export default function GenderModal({ onPick, onClose }: { onPick: (g: Gender) => void; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="animate-sheet w-full rounded-t-3xl bg-bg p-6 sm:max-w-sm sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gender-title"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="gender-title" className="font-display text-xl font-bold">
              Una sola pregunta
            </h2>
            <p className="mt-1 text-sm text-muted">
              Este plan tiene una restricción de quién puede sumarse. ¿Cómo te identificás? Lo guardamos para no volver a preguntarte.
            </p>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-surface" aria-label="Cerrar">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2">
          {OPTIONS.map(([value, label]) => (
            <button
              key={value}
              onClick={() => onPick(value)}
              className="rounded-xl bg-surface py-3 text-sm font-semibold transition hover:bg-ink hover:text-white"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
