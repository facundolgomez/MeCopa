import type { ContactType, PlanContacts } from "./types";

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

export function contactLinks(c: PlanContacts): ContactLink[] {
  const links: ContactLink[] = [];
  if (c.whatsapp_group_link)
    links.push({ kind: "group", label: "Entrar al grupo de WhatsApp", href: c.whatsapp_group_link });
  if (c.whatsapp_number)
    links.push({ kind: "phone", label: "Escribir por WhatsApp", href: `https://wa.me/${c.whatsapp_number}` });
  if (c.instagram_user)
    links.push({ kind: "instagram", label: "Ver Instagram", href: `https://instagram.com/${c.instagram_user}` });
  return links;
}

const TYPE_LABEL: Record<ContactType, string> = {
  whatsapp_group: "grupo de WhatsApp",
  whatsapp_number: "WhatsApp",
  instagram: "Instagram",
};

/** Texto corto del tipo de contacto, sin revelar el dato */
export function contactSummary(types: ContactType[]): string {
  if (types.length === 0) return "";
  return `Contacto: ${types.map((t) => TYPE_LABEL[t]).join(" · ")}`;
}
