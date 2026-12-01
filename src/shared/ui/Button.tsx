import type { ComponentProps } from "react";
import { cn } from "../lib/cn.ts";
import { buttonVariants, type ButtonVariantProps } from "./buttonVariants.ts";

export interface ButtonProps extends ComponentProps<"button">, ButtonVariantProps {}

/** 버튼 — <Button variant="secondary" size="sm">. type 기본값은 "button"(폼 안에서 뜻하지 않게 보내지 않게) */
export function Button({ className, variant, size, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
