/**
 * Analytics Scene Component
 * 
 * Renders analytics/dashboard views with metrics and charts.
 * Displays widgets in a responsive grid layout.
 * 
 * Features:
 * - Metric widgets (KPIs)
 * - Chart widgets (line, bar, pie, etc.)
 * - Responsive grid layout
 * - Auto-refresh capability
 * - Loading states
 * 
 * @module sdui/scenes/AnalyticsScene
 */

import { UISchema, SchemaWidget } from '../core/types';
import { MetricWidget } from '../components/widgets/MetricWidget';
import { ChartWidget } from '../components/widgets/ChartWidget';
import { Alert, AlertDescription } from "@vivtel/ui/base";
import { AlertCircle } from 'lucide-react';
import type { FrontendUISchema, FrontendWidgetSchema } from '../types/frontend-schema.types';

/**
 * Analytics scene props
 */
export interface AnalyticsSceneProps {
  /** Frontend UI schema */
  schema: FrontendUISchema;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Render widget based on type
 * 
 * @param widget - Widget configuration
 * @returns Widget component
 */
function renderWidget(widget: FrontendWidgetSchema) {
  switch (widget.type) {
    case 'metric':
      return <MetricWidget key={widget.id} widget={widget as any} />;

    case 'chart':
      return <ChartWidget key={widget.id} widget={widget as any} className="col-span-full" />;

    default:
      return (
        <div key={widget.id} className="p-4 border rounded-lg">
          <p className="text-sm text-muted-foreground">
            Unsupported widget type: {widget.type}
          </p>
        </div>
      );
  }
}

/**
 * Extract all widgets from schema
 * 
 * @param schema - Frontend UI schema
 * @returns Array of widgets
 */
function extractWidgets(schema: FrontendUISchema): FrontendWidgetSchema[] {
  // For analytics scene, widgets are at the top level
  return schema.widgets || [];
}

/**
 * Analytics Scene Component
 * 
 * Renders a dashboard with metrics and charts based on UI schema.
 * Automatically arranges widgets in a responsive grid.
 * 
 * @param props - Component props
 * @returns Analytics scene component
 * 
 * @example
 * ```tsx
 * function DashboardOverview() {
 *   const { schema, isLoading } = useSchema('dashboard', 'overview');
 * 
 *   if (isLoading) return <div>Loading...</div>;
 *   if (!schema) return null;
 * 
 *   return <AnalyticsScene schema={schema} />;
 * }
 * ```
 */
export function AnalyticsScene({ schema, className }: AnalyticsSceneProps) {
  try {
    // Extract widgets from schema
    const widgets = extractWidgets(schema);

    if (widgets.length === 0) {
      return (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            No widgets configured for this dashboard.
          </AlertDescription>
        </Alert>
      );
    }

    // Separate metrics and charts for better layout
    const metrics = widgets.filter(w => w.type === 'metric');
    const charts = widgets.filter(w => w.type === 'chart');
    const others = widgets.filter(w => w.type !== 'metric' && w.type !== 'chart');

    return (
      <div className={className}>
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold">{schema.label}</h1>
        </div>

        {/* Metrics Grid */}
        {metrics.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {metrics.map(renderWidget)}
          </div>
        )}

        {/* Charts Grid */}
        {charts.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {charts.map(renderWidget)}
          </div>
        )}

        {/* Other Widgets */}
        {others.length > 0 && (
          <div className="grid grid-cols-1 gap-6">
            {others.map(renderWidget)}
          </div>
        )}
      </div>
    );
  } catch (error: any) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to render analytics: {error.message}
        </AlertDescription>
      </Alert>
    );
  }
}
