import { type ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Card({ children, className = "", onClick }: CardProps) {
  return (
    <div
      className={`rounded-md bg-surface-1 p-4 ${onClick ? "cursor-pointer transition duration-200 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-surface-2" : ""} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  subtext,
  trend,
  hero = false,
}: {
  label: string;
  value: string;
  subtext?: string;
  trend?: "up" | "down" | "flat" | "unknown";
  hero?: boolean;
}) {
  const trendColors = {
    up: "text-warning",
    down: "text-primary",
    flat: "text-on-surface-muted",
    unknown: "text-on-surface-faint",
  };

  return (
    <Card className={hero ? "bg-surface-2" : ""}>
      <p className="text-[13px] font-medium text-on-surface-muted">{label}</p>
      <p
        className={`font-semibold text-on-surface-strong mt-1 ${
          hero ? "text-[2rem] leading-10" : "text-xl"
        }`}
      >
        {value}
      </p>
      {subtext && (
        <p className={`text-sm mt-0.5 ${trend ? trendColors[trend] : "text-on-surface-muted"}`}>
          {subtext}
        </p>
      )}
    </Card>
  );
}
