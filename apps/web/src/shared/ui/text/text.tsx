import type { HTMLAttributes, ReactNode, TimeHTMLAttributes } from "react";
import "./text.scss";

type TextProps = HTMLAttributes<HTMLElement> & {
  size?: "80" | "60" | "32" | "24" | "20" | "18" | "16" | "14" | "12" | "inherit";
  color?: "primary" | "white" | "secondary" | "secondary-inverse" | "inherit" | "white-sec" | "disabled" | "blue" | "grey";
  weight?: "300" | "400" | "500" | "600" | "700" | "800";
  center?: boolean;
  uppercase?: boolean;
  children: ReactNode;
} & (
  | { tag?: "p" | "span" | "strong" | "b" | "small"; dateTime?: never }
  | { tag: "time"; dateTime?: TimeHTMLAttributes<HTMLTimeElement>["dateTime"] }
);

export function Text({
  tag: Tag = "p",
  size = "inherit",
  color = "inherit",
  center,
  uppercase,
  weight,
  className,
  children,
  ...props
}: TextProps) {
  const classes = ["text"];
  if (size !== "inherit") classes.push(`text_size_${size}`);
  if (color !== "inherit") classes.push(`text_color_${color}`);
  if (weight) classes.push(`text_weight_${weight}`);
  if (center) classes.push("text-center");
  if (uppercase) classes.push("uppercase");
  if (className) classes.push(className);

  return <Tag {...props} className={classes.join(" ")}>{children}</Tag>;
}
