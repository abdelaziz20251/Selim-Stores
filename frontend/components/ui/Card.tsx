import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export default function Card({ children, className, hover = true }: CardProps) {
  return (
    <div
      className={cn(
        "bg-surface rounded-lg shadow-md border border-border overflow-hidden transition-all duration-300",
        hover && "hover:shadow-card-hover",
        className
      )}
    >
      {children}
    </div>
  );
}

