export const TAGS = [
  "Fútbol",
  "Cine",
  "Comida",
  "Birra",
  "Río",
  "Música",
  "Boliche",
  "Lectura",
  "Juegos",
  "Deporte",
  "Otro",
] as const;

// Clave de la variable CSS de cada tag (ver app/globals.css)
export const TAG_COLOR_VAR: Record<string, string> = {
  Fútbol: "var(--tag-futbol)",
  Cine: "var(--tag-cine)",
  Comida: "var(--tag-comida)",
  Birra: "var(--tag-birra)",
  Río: "var(--tag-rio)",
  Música: "var(--tag-musica)",
  Boliche: "var(--tag-boliche)",
  Lectura: "var(--tag-lectura)",
  Juegos: "var(--tag-juegos)",
  Deporte: "var(--tag-deporte)",
  Otro: "var(--tag-otro)",
};

export const ZONES = [
  "Centro",
  "Pichincha",
  "Fisherton",
  "Echesortu",
  "Alberdi",
  "La Florida",
  "Arroyito",
  "Abasto",
  "Barrio Martin",
  "Parque Independencia",
  "Costanera",
  "Puerto Norte",
  "Islas",
  "Otra",
] as const;

export const GENDER_LABEL = {
  female: "Solo chicas",
  male: "Solo chicos",
} as const;
