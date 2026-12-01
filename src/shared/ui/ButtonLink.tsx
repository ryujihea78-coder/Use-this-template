import { Link, type LinkProps } from "react-router";
import { cn } from "../lib/cn.ts";
import { buttonVariants, type ButtonVariantProps } from "./buttonVariants.ts";

export interface ButtonLinkProps extends LinkProps, ButtonVariantProps {}

/** 버튼 모양의 링크 — 다른 주소로 옮길 때는 <Button> 대신 이것(DAY 31 Link) */
export function ButtonLink({ className, variant, size, ...props }: ButtonLinkProps) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
