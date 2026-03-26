import { useEffect, useState } from "react";
import { Card, CardContent } from "@vivtel/ui/base";
import { Skeleton } from "@vivtel/ui/base";
import { useCustom } from "@refinedev/core";
import { SchemaWidget } from "../../core/types";
import { cn } from "@vivtel/ui/utils";
import { renderLucideIcon } from "../../utils/icon.util";
import { ArrowDown, ArrowUp } from "lucide-react";

interface MetricTrend {
  percentage: number;
  direction: "up" | "down";
}

export interface MetricWidgetProps {
  widget: SchemaWidget & {
    value?: string | number;
    trend?: MetricTrend;
    description?: string;
  };
  className?: string;
}

function getColorClasses(color?: string) {
  const colors: Record<string, { bg: string; icon: string }> = {
    blue: {
      bg: "bg-blue-100 dark:bg-blue-950/40",
      icon: "text-blue-700 dark:text-blue-400",
    },
    orange: {
      bg: "bg-orange-100 dark:bg-orange-950/40",
      icon: "text-orange-700 dark:text-orange-400",
    },
    red: {
      bg: "bg-red-100 dark:bg-red-950/40",
      icon: "text-red-700 dark:text-red-400",
    },
    purple: {
      bg: "bg-purple-100 dark:bg-purple-950/40",
      icon: "text-purple-700 dark:text-purple-400",
    },
    green: {
      bg: "bg-green-100 dark:bg-green-950/40",
      icon: "text-green-700 dark:text-green-400",
    },
  };
  return colors[color || "blue"] || colors.blue;
}

function formatValue(value: any): string {
  if (typeof value === "number") return value.toLocaleString();
  return String(value);
}

export function MetricWidget({ widget, className }: MetricWidgetProps) {
  const [value, setValue] = useState<any>(widget.value ?? null);
  const colors = getColorClasses(widget.color);

  const {
    query: { data, isLoading, error },
  } = useCustom({
    url: widget.dataSource || "",
    method: "get",
    queryOptions: {
      enabled: !!widget.dataSource && widget.value === undefined,
    },
  });

  useEffect(() => {
    if (data) {
      const responseData = data as any;
      const metricValue = widget.valueKey ? responseData[widget.valueKey] : responseData;
      setValue(metricValue);
    }
  }, [data, widget.valueKey]);

  if (isLoading) {
    return (
      <Card className={cn("border-0 shadow-sm", className)}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <Skeleton className="h-4 w-28 mb-3" />
              <Skeleton className="h-10 w-24 mb-2" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-14 w-14 rounded-xl" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={cn("border-0 shadow-sm", className)}>
        <CardContent className="p-6">
          <p className="text-sm font-medium text-muted-foreground mb-2">
            {widget.label}
          </p>
          <p className="text-sm text-destructive">Failed to load</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      className={cn(
        "border-0 shadow-sm hover:shadow-md transition-shadow",
        className,
      )}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-muted-foreground mb-3">
              {widget.label}
            </p>
            <div className="flex items-baseline gap-3 mb-2">
              <h3 className="text-4xl font-bold tracking-tight">
                {formatValue(value)}
              </h3>
              {widget.trend && (
                <div
                  className={cn(
                    "flex items-center gap-1 text-sm font-semibold px-2 py-1 rounded-full",
                    widget.trend.direction === "up"
                      ? "text-green-700 bg-green-100 dark:text-green-400 dark:bg-green-950/50"
                      : "text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-950/50",
                  )}
                >
                  {widget.trend.direction === "up" ? (
                    <ArrowUp className="h-3.5 w-3.5" />
                  ) : (
                    <ArrowDown className="h-3.5 w-3.5" />
                  )}
                  <span>{Math.abs(widget.trend.percentage)}%</span>
                </div>
              )}
            </div>
            {widget.description && (
              <p className="text-xs text-muted-foreground font-medium">
                {widget.description}
              </p>
            )}
          </div>
          {widget.icon && (
            <div className={cn("rounded-xl p-3.5 shrink-0", colors?.bg)}>
              {renderLucideIcon(widget.icon, {
                className: cn("h-7 w-7", colors?.icon),
                strokeWidth: 2,
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
