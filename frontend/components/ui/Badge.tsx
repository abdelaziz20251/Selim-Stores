import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  children: ReactNode;
  variant?: "default" | "success" | "warning" | "danger";
  className?: string;
}

export default function Badge({
  children,
  variant = "default",
  className,
}: BadgeProps) {
  const variants = {
    default: "text-text font-semibold",
    success: "bg-success/20 text-success",
    warning: "bg-accent/30 text-primary-hover",
    danger: "bg-danger/20 text-danger",
  };

  const badgeStyle = variant === "default" 
    ? { background: "var(--grad-accent)" }
    : undefined;

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        variants[variant],
        className
      )}
      style={badgeStyle}
    >
      {children}
    </span>
  );
}

