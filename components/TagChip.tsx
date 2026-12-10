import { TAG_COLOR_VAR } from "@/lib/constants";

export default function TagChip({ tag }: { tag: string }) {
  return (
    <span
      className="rounded-full px-2.5 py-1 text-xs font-medium text-ink"
      style={{ background: TAG_COLOR_VAR[tag] ?? "var(--tag-otro)" }}
    >
      {tag}
    </span>
  );
}
