
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { ArrowDown, ArrowUp } from "lucide-react";

const kpiCardVariants = cva("", {
  variants: {
    trend: {
      positive: "text-green-600",
      negative: "text-red-600",
      neutral: "text-gray-600",
    },
  },
  defaultVariants: {
    trend: "neutral",
  },
});

interface KpiCardProps {
  title: string;
  value: string | number;
  trend?: number;
  trendLabel?: string| number;
  icon?: React.ReactNode;
  className?: string;
}

export function KpiCard({
  title,
  value,
  trend = 0,
  trendLabel,
  icon,
  className,
}: KpiCardProps) {
  const trendType = trend > 0 ? "positive" : trend < 0 ? "negative" : "neutral";
  const absPercentage = Math.abs(trend);

  return (
    <div className={cn("kpi-card", className)}>
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        {icon && <div className="text-primary">{icon}</div>}
      </div>
      <div className="flex items-baseline gap-2 mb-1">
        <span className="text-2xl font-semibold">{value}</span>
        {trend !== 0 && (
          <div
            className={cn(
              "flex items-center text-xs font-medium",
              kpiCardVariants({ trend: trendType })
            )}
          >
            {trend > 0 ? (
              <ArrowUp className="h-3 w-3 mr-1" />
            ) : trend < 0 ? (
              <ArrowDown className="h-3 w-3 mr-1" />
            ) : null}
            {absPercentage}%
          </div>
        )}
      </div>
      {trend !== 0 && (
        <p className="text-xs text-muted-foreground">{trendLabel}</p>
      )}
    </div>
  );
}
