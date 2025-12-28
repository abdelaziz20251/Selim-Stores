import { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  children: ReactNode;
}

export default function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  const baseStyles =
    "font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg disabled:opacity-50 disabled:cursor-not-allowed";

  const variants = {
    primary:
      "text-white hover:opacity-95 focus:ring-accent shadow-premium",
    secondary:
      "bg-surface text-text hover:bg-surface2 focus:ring-accent border border-border shadow-sm hover:shadow-md hover:border-primary/20",
    outline:
      "border-2 border-primary text-text hover:bg-surface2 hover:border-primary-hover focus:ring-accent bg-transparent",
    ghost: "text-text hover:bg-surface2 focus:ring-accent bg-transparent",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg",
  };

  const buttonStyle = variant === "primary" 
    ? { background: "var(--grad-primary)" }
    : undefined;

  return (
    <button
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      style={buttonStyle}
      {...props}
    >
      {children}
    </button>
  );
}

