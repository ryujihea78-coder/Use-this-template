import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";

const alertVariants = cva("rounded-md border px-4 py-3 text-sm", {
  variants: {
    tone: {
      error: "border-danger/30 bg-danger-soft text-danger",
      info: "border-border bg-muted text-foreground",
      notice: "border-notice/40 bg-notice-soft text-notice-foreground",
    },
  },
  defaultVariants: { tone: "error" },
});

export interface AlertProps extends ComponentProps<"div">, VariantProps<typeof alertVariants> {}

/** 알림 상자 — 오류(error, 기본) · 안내(info) · 주의(notice). 오류는 화면 읽기 프로그램이 바로 읽음 */
export function Alert({ className, tone, ...props }: AlertProps) {
  return (
    <div
      role={tone === "error" || tone == null ? "alert" : "status"}
      className={cn(alertVariants({ tone }), className)}
      {...props}
    />
  );
}
