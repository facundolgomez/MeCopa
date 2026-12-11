"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import type { AllowedGender, NewContacts, NewPlan } from "@/lib/types";
import { TAGS, TAG_COLOR_VAR, ZONES } from "@/lib/constants";
import { weekendOptions, type WeekendOption } from "@/lib/dates";
import { cleanInstagram, cleanPhone } from "@/lib/contact";

type Props = {
  creatorName: string;
  creatorAvatarUrl: string | null;
  onClose: () => void;
  onSubmit: (plan: NewPlan, contacts: NewContacts, image: File | null) => Promise<string | null>; // devuelve mensaje de error o null
};

const inputClass =
  "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-base outline-none sm:text-sm transition focus:border-ink";
const labelClass = "mb-1.5 block text-sm font-semibold";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export default function PlanFormModal({ creatorName, creatorAvatarUrl, onClose, onSubmit }: Props) {
  const weekends = useMemo(() => weekendOptions(), []);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState<string>("");
  const [time, setTime] = useState("");
  const [zone, setZone] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [capacity, setCapacity] = useState("");
  const [gender, setGender] = useState<AllowedGender | null>(null);
  const [groupLink, setGroupLink] = useState("");
  const [phone, setPhone] = useState("");
  const [instagram, setInstagram] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const preview = useMemo(() => (image ? URL.createObjectURL(image) : null), [image]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  function pickImage(file: File | undefined) {
    if (!file) return;
    if (!IMAGE_TYPES.includes(file.type)) return setError("La foto tiene que ser jpg, png o webp.");
    if (file.size > MAX_IMAGE_BYTES) return setError("La foto pesa más de 5 MB. Probá con una más liviana.");
    setError(null);
    setImage(file);
  }
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function toggleTag(t: string) {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanTitle = title.trim();
    const cleanGroup = groupLink.trim();
    const cleanNumber = cleanPhone(phone);
    const cleanIg = cleanInstagram(instagram);
    const cap = capacity.trim() === "" ? null : Number(capacity);

    if (!cleanTitle) return setError("Poné un título para el plan.");
    if (!date) return setError("Elegí el día.");
    if (!time) return setError("Elegí la hora.");
    if (!zone) return setError("Elegí la zona.");
    if (!cleanGroup && !cleanNumber && !cleanIg)
      return setError("Cargá al menos un contacto (grupo, WhatsApp o Instagram).");
    if (cleanGroup && !cleanGroup.startsWith("https://chat.whatsapp.com/"))
      return setError("El link del grupo tiene que empezar con https://chat.whatsapp.com/");
    if (phone.trim() && (cleanNumber.length < 8 || cleanNumber.length > 15))
      return setError("Revisá el número de WhatsApp (con código de país, ej. 5493411234567).");
    if (cap !== null && (!Number.isInteger(cap) || cap < 2 || cap > 50))
      return setError("El cupo tiene que ser entre 2 y 50 personas.");

    setSaving(true);
    const err = await onSubmit(
      {
        creator_name: creatorName,
        creator_avatar_url: creatorAvatarUrl,
        title: cleanTitle,
        description: description.trim() || null,
        tags,
        zone,
        event_date: date,
        event_time: time,
        capacity: cap,
        allowed_gender: gender,
        image_url: null,
      },
      {
        whatsapp_group_link: cleanGroup || null,
        whatsapp_number: cleanNumber || null,
        instagram_user: cleanIg || null,
      },
      image
    );
    setSaving(false);
    if (err) setError(err);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className="animate-sheet flex max-h-[92dvh] w-full flex-col rounded-t-3xl bg-bg sm:max-w-lg sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-title"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id="form-title" className="font-display text-xl font-bold">
            Publicá tu plan
          </h2>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-surface" aria-label="Cerrar">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <div>
            <label className={labelClass} htmlFor="title">
              ¿Qué plan? *
            </label>
            <input
              id="title"
              className={inputClass}
              maxLength={80}
              placeholder="Ej: Fútbol 5 en Fisherton"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="desc">
              Descripción <span className="font-normal text-muted">(opcional)</span>
            </label>
            <textarea
              id="desc"
              className={`${inputClass} resize-none`}
              rows={2}
              maxLength={300}
              placeholder="Contá un poco más"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div>
            <span className={labelClass}>¿Qué día? *</span>
            <DayRow title="Este finde" options={weekends.current} value={date} onChange={setDate} />
            <DayRow title="El próximo" options={weekends.next} value={date} onChange={setDate} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass} htmlFor="time">
                Hora *
              </label>
              <input id="time" type="time" className={inputClass} value={time} onChange={(e) => setTime(e.target.value)} />
            </div>
            <div>
              <label className={labelClass} htmlFor="zone">
                Zona *
              </label>
              <select id="zone" className={inputClass} value={zone} onChange={(e) => setZone(e.target.value)}>
                <option value="">Elegí</option>
                {ZONES.map((z) => (
                  <option key={z}>{z}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className={labelClass}>
              Categorías <span className="font-normal text-muted">(opcional)</span>
            </span>
            <div className="flex flex-wrap gap-2">
              {TAGS.map((t) => {
                const on = tags.includes(t);
                return (
                  <button
                    type="button"
                    key={t}
                    onClick={() => toggleTag(t)}
                    className={`rounded-full border px-3 py-1.5 text-sm transition ${
                      on ? "border-ink font-semibold" : "border-transparent text-muted"
                    }`}
                    style={{ background: on ? TAG_COLOR_VAR[t] : "var(--surface)" }}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass} htmlFor="cap">
                Cupo <span className="font-normal text-muted">(opcional)</span>
              </label>
              <input
                id="cap"
                type="number"
                inputMode="numeric"
                min={2}
                max={50}
                placeholder="Sin límite"
                className={inputClass}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
              />
              <p className="mt-1 text-xs text-muted">Te contamos a vos.</p>
            </div>
            <div>
              <span className={labelClass}>¿Quién se suma?</span>
              <div className="flex flex-col gap-1.5">
                {(
                  [
                    [null, "Cualquiera"],
                    ["female", "Solo chicas"],
                    ["male", "Solo chicos"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    type="button"
                    key={label}
                    onClick={() => setGender(val)}
                    className={`rounded-xl px-3 py-1.5 text-left text-sm transition ${
                      gender === val ? "bg-ink font-semibold text-white" : "bg-surface text-muted"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <span className={labelClass}>
              Foto <span className="font-normal text-muted">(opcional · jpg, png o webp, máx. 5 MB)</span>
            </span>
            {preview ? (
              <div className="relative">
                <img src={preview} alt="Vista previa" className="aspect-video w-full rounded-xl object-cover" />
                <button
                  type="button"
                  onClick={() => setImage(null)}
                  className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5 text-white"
                  aria-label="Sacar foto"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex aspect-[16/6] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line bg-surface text-sm text-muted transition hover:border-ink">
                <ImagePlus className="h-5 w-5" />
                Subí una foto del plan
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => {
                    pickImage(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
            )}
          </div>

          <fieldset className="space-y-2.5">
            <legend className={labelClass}>Contacto * <span className="font-normal text-muted">(al menos uno)</span></legend>
            <p className="-mt-1 text-xs text-muted">Solo lo ven los que se suman.</p>
            <input
              className={inputClass}
              type="url"
              placeholder="Link del grupo de WhatsApp"
              value={groupLink}
              onChange={(e) => setGroupLink(e.target.value)}
            />
            <input
              className={inputClass}
              type="tel"
              placeholder="Tu WhatsApp (ej. 54 9 341 123 4567)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <input
              className={inputClass}
              placeholder="Tu Instagram (ej. @usuario)"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
            />
          </fieldset>

          {error && <p className="rounded-xl bg-accent/10 px-3 py-2 text-sm font-medium text-accent-hover">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-xl bg-accent py-3 text-sm font-semibold text-on-accent transition hover:bg-accent-hover disabled:opacity-60"
          >
            {saving ? "Publicando..." : "Publicar plan"}
          </button>
        </form>
      </div>
    </div>
  );
}

function DayRow({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: WeekendOption[];
  value: string;
  onChange: (iso: string) => void;
}) {
  if (options.length === 0) return null;
  return (
    <div className="mb-2">
      <p className="mb-1 text-xs text-muted">{title}</p>
      <div className="grid grid-cols-4 gap-2">
        {options.map((o) => (
          <button
            type="button"
            key={o.iso}
            onClick={() => onChange(o.iso)}
            className={`rounded-xl px-1 py-2 text-center text-sm transition ${
              value === o.iso ? "bg-ink font-semibold text-white" : "bg-surface text-ink"
            }`}
          >
            <span className="block text-xs opacity-70">{o.name}</span>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
