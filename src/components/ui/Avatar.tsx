import { cn, initials } from "@/lib/utils";

interface AvatarProps {
  name?: string | null;
  url?: string | null;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const sizeClass: Record<NonNullable<AvatarProps["size"]>, string> = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
};

// Deterministic color from a name so teammates are visually distinguishable.
const palette = [
  "bg-rose-500/80",
  "bg-orange-500/80",
  "bg-amber-500/80",
  "bg-emerald-500/80",
  "bg-teal-500/80",
  "bg-sky-500/80",
  "bg-indigo-500/80",
  "bg-fuchsia-500/80",
];

function colorFor(name?: string | null): string {
  if (!name) return palette[6];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return palette[h % palette.length];
}

export function Avatar({ name, url, size = "sm", className }: AvatarProps) {
  if (url) {
    return (
      <img
        src={url}
        alt={name ?? "avatar"}
        className={cn(
          "rounded-full object-cover ring-2 ring-bg-subtle",
          sizeClass[size],
          className,
        )}
      />
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold text-white ring-2 ring-bg-subtle",
        colorFor(name),
        sizeClass[size],
        className,
      )}
      aria-label={name ?? "user"}
    >
      {initials(name)}
    </span>
  );
}
