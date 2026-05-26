import { type ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

const variants = {
  primary: "bg-primary text-on-primary hover:brightness-105 active:brightness-95",
  secondary:
    "bg-primary-container text-on-primary-container hover:bg-primary/20 active:bg-primary/25",
  ghost: "bg-transparent text-on-surface hover:bg-white/8 active:bg-white/12",
  danger: "bg-error/10 text-error hover:bg-error/20 active:bg-error/25",
};

const sizes = {
  sm: "min-h-9 px-3 py-1.5 text-sm rounded-xs",
  md: "min-h-10 px-5 py-2.5 text-sm rounded-sm",
  lg: "min-h-12 px-6 py-3 text-base rounded-sm",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center font-medium transition duration-200 ease-[cubic-bezier(0.2,0,0,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-0 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
