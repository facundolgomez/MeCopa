import type { Plan } from "./types";

/** "+54 9 341 123-4567" -> "5493411234567" */
export function cleanPhone(input: string): string {
  return input.replace(/\D/g, "");
}

/** "@usuario" o "instagram.com/usuario/" -> "usuario" */
export function cleanInstagram(input: string): string {
  return input
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\/.*$/, "")
    .trim();
}

export type ContactLink = { kind: "group" | "phone" | "instagram"; label: string; href: string };

export function contactLinks(plan: Plan): ContactLink[] {
  const links: ContactLink[] = [];
  if (plan.whatsapp_group_link)
    links.push({ kind: "group", label: "Entrar al grupo de WhatsApp", href: plan.whatsapp_group_link });
  if (plan.whatsapp_number)
    links.push({ kind: "phone", label: "Escribir por WhatsApp", href: `https://wa.me/${plan.whatsapp_number}` });
  if (plan.instagram_user)
    links.push({ kind: "instagram", label: "Ver Instagram", href: `https://instagram.com/${plan.instagram_user}` });
  return links;
}

/** Texto corto del tipo de contacto, sin revelar el dato */
export function contactSummary(plan: Plan): string {
  const parts: string[] = [];
  if (plan.whatsapp_group_link) parts.push("grupo de WhatsApp");
  if (plan.whatsapp_number) parts.push("WhatsApp");
  if (plan.instagram_user) parts.push("Instagram");
  return `Contacto: ${parts.join(" · ")}`;
}
