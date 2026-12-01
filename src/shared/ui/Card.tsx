import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";

const cardVariants = cva("rounded-lg border border-border bg-surface", {
  variants: {
    padding: { none: "", md: "p-5" },
    /** 링크 · 버튼 안에서 — 마우스를 올리면 테두리가 짙어짐 */
    interactive: { true: "transition hover:border-foreground/30 hover:shadow-sm", false: "" },
  },
  defaultVariants: { padding: "md", interactive: false },
});

export interface CardProps extends ComponentProps<"div">, VariantProps<typeof cardVariants> {}

/** 테두리 상자 — 목록의 한 칸, 폼 묶음 */
export function Card({ className, padding, interactive, ...props }: CardProps) {
  return <div className={cn(cardVariants({ padding, interactive }), className)} {...props} />;
}
