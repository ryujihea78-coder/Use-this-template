import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn.ts";

const avatarVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-full bg-muted font-semibold text-muted-foreground select-none",
  {
    variants: { size: { sm: "size-7 text-xs", md: "size-10 text-sm" } },
    defaultVariants: { size: "md" },
  },
);

interface AvatarProps extends VariantProps<typeof avatarVariants> {
  name: string;
  className?: string;
}

/** 사람 동그라미 — 이름의 첫 글자 */
export function Avatar({ name, size, className }: AvatarProps) {
  return (
    <span className={cn(avatarVariants({ size }), className)} aria-hidden="true">
      {name.trim().charAt(0) || "?"}
    </span>
  );
}
