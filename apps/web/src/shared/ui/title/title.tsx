import type { ReactNode } from "react";
import "./title.scss";

interface TitleProps {
  tag?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "span" | "p"
  size?: "120" | "100" | "80" | "60" | "40" | "34" | "28" | "24" | "20" | "18"
  color?: "white" | "primary"
  weight?: "300" | "400" | "500" | "600" | "700" | "800"
  center?: boolean
  uppercase?: boolean
  className?: string
  children: ReactNode
}


export function Title({
  tag: Tag = "h2",
  size = Tag === "h1" ? "34" : Tag === "h2" ? "24" : "20",
  color = "primary",
  center,
  uppercase,
  weight,
  className,
  children,
}: TitleProps) {
  const classes = ["title", `title_size_${size}`, `title_color_${color}`];
  if (weight) classes.push(`title_weight_${weight}`);
  if (center) classes.push("text-center");
  if (uppercase) classes.push("uppercase");
  if (className) classes.push(className);

  return <Tag className={classes.join(" ")}>{children}</Tag>;
}

