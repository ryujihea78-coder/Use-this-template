import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";

/** 여러 줄 입력 칸 — 이름표는 <Field>로 감쌈 */
export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "w-full rounded-md border border-input bg-surface px-3 py-2 text-sm leading-6 outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-1 focus:ring-ring disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
