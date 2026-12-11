/* eslint-disable @next/next/no-img-element */
"use client";

import { AtSign, Calendar, Clock, MapPin, MessageCircle, Phone, Trash2, Users } from "lucide-react";
import type { Participant, Plan, PlanContacts } from "@/lib/types";
import { GENDER_LABEL } from "@/lib/constants";
import { friendlyDate, shortTime } from "@/lib/dates";
import { contactLinks, contactSummary } from "@/lib/contact";
import Avatar from "./Avatar";
import TagChip from "./TagChip";

type Props = {
  plan: Plan;
  participants: Participant[];
  contacts?: PlanContacts; // solo llega si el usuario está adentro
  userId: string | null;
  userGender: string | null;
  busy?: boolean;
  onJoin: (plan: Plan) => void;
  onLeave?: (plan: Plan) => void;
  onDelete?: (plan: Plan) => void;
};

export default function PlanCard({ plan, participants, contacts, userId, userGender, busy, onJoin, onLeave, onDelete }: Props) {
  const count = participants.length;
  const isFull = plan.capacity !== null && count >= plan.capacity;
  const isMine = userId === plan.creator_id;
  const isIn = !!userId && participants.some((p) => p.user_id === userId);
  // Solo bloqueamos por género si ya sabemos el género del usuario
  const genderBlocked = !!plan.allowed_gender && !!userGender && userGender !== plan.allowed_gender;

  const counter =
    plan.capacity === null
      ? `${count} ${count === 1 ? "anotado" : "anotados"}`
      : isFull
        ? `${count}/${plan.capacity} · Completo`
        : `${count}/${plan.capacity}`;

  const types = plan.contact_types ?? [];
  const ContactIcon = types.includes("whatsapp_group") ? MessageCircle : types.includes("whatsapp_number") ? Phone : AtSign;

  return (
    <article className="flex flex-col rounded-2xl border border-line bg-bg p-4 transition hover:shadow-[0_6px_24px_rgba(0,0,0,0.06)]">
      {plan.image_url && (
        <img
          src={plan.image_url}
          alt={plan.title}
          className="mb-4 aspect-video w-full rounded-xl object-cover"
          loading="lazy"
        />
      )}

      <div className="flex items-start justify-between gap-2">
        {plan.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {plan.tags.map((t) => (
              <TagChip key={t} tag={t} />
            ))}
          </div>
        ) : (
          <span />
        )}
        {isMine && (
          <span className="shrink-0 rounded-full bg-ink px-2.5 py-1 text-xs font-semibold text-white">Tu plan</span>
        )}
      </div>

      <h2 className="mt-3 font-display text-xl font-bold leading-tight">{plan.title}</h2>
      {plan.description && <p className="mt-1.5 line-clamp-2 text-sm text-muted">{plan.description}</p>}

      <ul className="mt-3 space-y-1.5 text-sm">
        <li className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted" /> {friendlyDate(plan.event_date)}
        </li>
        <li className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted" /> {shortTime(plan.event_time)} hs
        </li>
        <li className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-muted" /> {plan.zone}
        </li>
      </ul>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {plan.allowed_gender && (
          <span className="rounded-full border border-line px-2.5 py-1 text-xs font-medium">
            {GENDER_LABEL[plan.allowed_gender]}
          </span>
        )}
        {plan.capacity !== null && (
          <span className="rounded-full border border-line px-2.5 py-1 text-xs font-medium">Cupo {plan.capacity}</span>
        )}
      </div>

      <div className="mt-4 flex items-center gap-2 text-sm">
        <Avatar name={plan.creator_name} url={plan.creator_avatar_url} size={24} />
        <span className="min-w-0 truncate text-muted">
          Organiza: <span className="font-medium text-ink">{plan.creator_name}</span>
        </span>
      </div>

      <div className="mt-auto pt-4">
        <div className="mb-3 flex items-center justify-between gap-2 text-sm">
          <span className={`flex items-center gap-1.5 font-medium ${isFull ? "text-disabled" : ""}`}>
            <Users className="h-4 w-4" /> {counter}
          </span>
          {!isIn && types.length > 0 && (
            <span className="flex min-w-0 items-center gap-1.5 truncate text-xs text-muted">
              <ContactIcon className="h-3.5 w-3.5 shrink-0" /> {contactSummary(types)}
            </span>
          )}
        </div>

        {isIn ? (
          <div className="space-y-2">
            <div className="rounded-xl bg-success/10 px-3 py-2 text-center text-sm font-semibold text-success">
              ¡Ya estás adentro!
            </div>
            {!contacts && <p className="py-1 text-center text-xs text-muted">Cargando contacto...</p>}
            {contacts && contactLinks(contacts).map((l) => (
              <a
                key={l.kind}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-line py-2.5 text-sm font-semibold transition hover:bg-surface"
              >
                {l.kind === "instagram" ? (
                  <AtSign className="h-4 w-4" />
                ) : l.kind === "phone" ? (
                  <Phone className="h-4 w-4" />
                ) : (
                  <MessageCircle className="h-4 w-4" />
                )}
                {l.label}
              </a>
            ))}
            {isMine
              ? onDelete && (
                  <button
                    onClick={() => onDelete(plan)}
                    disabled={busy}
                    className="flex w-full items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-muted transition hover:text-accent"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Borrar plan
                  </button>
                )
              : onLeave && (
                  <button
                    onClick={() => onLeave(plan)}
                    disabled={busy}
                    className="w-full py-1.5 text-xs font-medium text-muted transition hover:text-ink"
                  >
                    Me bajo
                  </button>
                )}
          </div>
        ) : isFull ? (
          <button disabled className="w-full rounded-xl bg-disabled py-3 text-sm font-semibold text-white">
            Completo
          </button>
        ) : genderBlocked ? (
          <button disabled className="w-full rounded-xl bg-disabled py-3 text-sm font-semibold text-white">
            {GENDER_LABEL[plan.allowed_gender!]}
          </button>
        ) : (
          <button
            onClick={() => onJoin(plan)}
            disabled={busy}
            className="w-full rounded-xl bg-accent py-3 text-sm font-semibold text-on-accent transition hover:bg-accent-hover disabled:opacity-60"
          >
            {busy ? "Un toque..." : "¡Me copa!"}
          </button>
        )}
      </div>
    </article>
  );
}
