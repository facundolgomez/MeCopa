/* eslint-disable @next/next/no-img-element */
export default function Avatar({
  name,
  url,
  size = 28,
}: {
  name: string;
  url: string | null | undefined;
  size?: number;
}) {
  const initial = (name || "?").trim().charAt(0).toUpperCase();
  if (url) {
    return (
      <img
        src={url}
        alt={name}
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-on-accent"
      style={{ width: size, height: size, fontSize: size * 0.45 }}
      aria-label={name}
    >
      {initial}
    </span>
  );
}
