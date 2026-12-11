import type { ComponentProps } from "react";

type Props = ComponentProps<"button"> & { variant?: "primary" | "outline" };

export function Button({ variant = "primary", className = "", ...props }: Props) {
  const style = variant === "primary"
    ? "bg-foreground py-2.5 text-sm font-medium text-background"
    : "border py-2";
  return <button className={`rounded-full px-5 disabled:opacity-50 ${style} ${className}`} {...props} />;
}
