import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";

/** 한 줄 입력 칸 — 이름표는 <Field>로 감쌈 */
export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-md border border-input bg-surface px-3 text-sm outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-1 focus:ring-ring disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
