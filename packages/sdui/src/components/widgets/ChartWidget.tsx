/**
 * Chart Widget Component
 * 
 * Displays charts (line, bar, area, pie) using recharts library.
 * Fetches data from specified data source using refine's useCustom hook.
 * 
 * Features:
 * - Multiple chart types (line, bar, area, pie, donut)
 * - Dynamic data fetching via refine
 * - Responsive design
 * - Loading states
 * - Error handling
 * 
 * @module sdui/components/widgets/ChartWidget
 */

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@vivtel/ui/base";
import { Skeleton } from "@vivtel/ui/base";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useCustom } from '@/hooks/use-resource';
import { SchemaWidget } from '../../core/types';

/**
 * Chart widget props
 */
export interface ChartWidgetProps {
  /** Widget configuration from schema */
  widget: SchemaWidget;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Default colors for charts
 */
const CHART_COLORS = [
  '#3b82f6', // blue
  '#10b981', // green
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // purple
  '#ec4899', // pink
];

/**
 * Render line chart
 */
function renderLineChart(data: any[], xKey: string, yKey: string) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={xKey} />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line
          type="monotone"
          dataKey={yKey}
          stroke={CHART_COLORS[0]}
          strokeWidth={2}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

/**
 * Render bar chart
 */
function renderBarChart(data: any[], xKey: string, yKey: string) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={xKey} />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey={yKey} fill={CHART_COLORS[0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/**
 * Render area chart
 */
function renderAreaChart(data: any[], xKey: string, yKey: string) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={xKey} />
        <YAxis />
        <Tooltip />
        <Legend />
        <Area
          type="monotone"
          dataKey={yKey}
          stroke={CHART_COLORS[0]}
          fill={CHART_COLORS[0]}
          fillOpacity={0.6}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/**
 * Render pie chart
 */
function renderPieChart(data: any[], xKey: string, yKey: string) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          dataKey={yKey}
          nameKey={xKey}
          cx="50%"
          cy="50%"
          outerRadius={100}
          label
        >
          {data.map((_entry, index) => (
            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

/**
 * Chart Widget Component
 * 
 * Displays a chart based on widget configuration.
 * Automatically fetches data using refine and renders appropriate chart type.
 * 
 * @param props - Component props
 * @returns Chart widget component
 * 
 * @example
 * ```tsx
 * <ChartWidget
 *   widget={{
 *     type: 'chart',
 *     key: 'visit_trends',
 *     label: 'Visit Trends',
 *     chartType: 'line',
 *     dataSource: '/api/dashboard/visit-trends',
 *     xKey: 'date',
 *     yKey: 'count'
 *   }}
 * />
 * ```
 */
export function ChartWidget({ widget, className }: ChartWidgetProps) {
  const [chartData, setChartData] = useState<any[]>([]);

  // Use refine's useCustom hook for data fetching
  const { data, isLoading, error } = useCustom({
    url: widget.dataSource || '',
    method: 'get',
    queryOptions: {
      enabled: !!widget.dataSource,
    },
  });

  /**
   * Extract and format chart data from response
   */
  useEffect(() => {
    if (data) {
      const responseData = data;
      const dataArray = Array.isArray(responseData) ? responseData : [];
      setChartData(dataArray);
    }
  }, [data]);

  /**
   * Render chart based on type
   */
  const renderChart = () => {
    if (!widget.xKey || !widget.yKey) {
      return <p className="text-sm text-muted-foreground">Invalid chart configuration</p>;
    }

    if (!chartData || chartData.length === 0) {
      return <p className="text-sm text-muted-foreground">No data available</p>;
    }

    const chartType = widget.chartType || 'line';

    switch (chartType) {
      case 'line':
        return renderLineChart(chartData, widget.xKey, widget.yKey);
      case 'bar':
        return renderBarChart(chartData, widget.xKey, widget.yKey);
      case 'area':
        return renderAreaChart(chartData, widget.xKey, widget.yKey);
      case 'pie':
      case 'donut':
        return renderPieChart(chartData, widget.xKey, widget.yKey);
      default:
        return <p className="text-sm text-muted-foreground">Unsupported chart type</p>;
    }
  };

  /**
   * Render loading state
   */
  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{widget.label}</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>
    );
  }

  /**
   * Render error state
   */
  if (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to load chart data';
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{widget.label}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-destructive">{errorMessage}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{widget.label}</CardTitle>
      </CardHeader>
      <CardContent>{renderChart()}</CardContent>
    </Card>
  );
}
