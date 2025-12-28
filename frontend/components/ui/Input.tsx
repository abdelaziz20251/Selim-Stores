import { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  type?: string;
  rows?: number;
}

export default function Input({
  label,
  error,
  className,
  type = "text",
  rows,
  ...props
}: InputProps) {
  const inputClasses = cn(
    "w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent bg-surface text-text transition-all",
    error && "border-danger focus:ring-danger",
    className
  );

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-text mb-1">
          {label}
        </label>
      )}
      {type === "textarea" ? (
        <textarea
          className={inputClasses}
          rows={rows || 4}
          {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          className={inputClasses}
          type={type}
          {...props}
        />
      )}
      {error && <p className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  );
}

