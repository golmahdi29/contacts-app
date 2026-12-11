import { cn, getAvatarTone, getDisplayName, getInitials } from "@/lib/format";

interface ContactAvatarProps {
  firstName: string;
  lastName?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: "size-9 text-xs",
  md: "size-11 text-sm",
  lg: "size-16 text-lg",
};

export function ContactAvatar({
  firstName,
  lastName,
  size = "md",
  className,
}: ContactAvatarProps) {
  const name = getDisplayName(firstName, lastName);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-bold ring-1 ring-inset",
        sizes[size],
        getAvatarTone(name),
        className,
      )}
    >
      {getInitials(firstName, lastName)}
    </span>
  );
}
