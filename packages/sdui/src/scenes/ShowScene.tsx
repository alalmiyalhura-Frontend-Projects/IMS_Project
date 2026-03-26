/**
 * Show Scene Component
 * 
 * Renders detail/show views for displaying resource data in read-only mode.
 * Displays fields in a structured layout with sections and tabs.
 * 
 * Features:
 * - Read-only field display
 * - Support for all field types
 * - Tabs and sections layout
 * - Action buttons (edit, delete, etc.)
 * - Formatted value display
 * 
 * @module sdui/scenes/ShowScene
 */

import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from "@vivtel/ui/base";
import { Card, CardContent, CardHeader, CardTitle } from "@vivtel/ui/base";
import { Badge } from "@vivtel/ui/base";
import { Skeleton } from "@vivtel/ui/base";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@vivtel/ui/base";
import { Separator } from "@vivtel/ui/base";
import { useOne } from "@refinedev/core";
import { ActionButton } from "../components/actions/ActionButton";
import { formatFieldValue } from "../utils/formatters";
import type { FrontendUISchema, FrontendFieldSchema } from '../types/frontend-schema.types';

/**
 * Show scene props
 */
export interface ShowSceneProps {
  /** Frontend UI schema */
  schema: FrontendUISchema;
  /** Resource ID to display */
  id: string | number;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Field Display Component
 * 
 * Renders a single field in read-only mode
 */
function FieldDisplay({ field, value }: { field: FrontendFieldSchema; value: any }) {
  const formattedValue = formatFieldValue(value, field as any);

  return (
    <div className="space-y-1">
      <dt className="text-sm font-medium text-muted-foreground">
        {field.label}
      </dt>
      <dd className="text-sm">
        {formattedValue !== null && formattedValue !== undefined ? (
          typeof formattedValue === 'string' ? (
            formattedValue
          ) : (
            formattedValue
          )
        ) : (
          <span className="text-muted-foreground">-</span>
        )}
      </dd>
      {field.helpText && (
        <p className="text-xs text-muted-foreground">{field.helpText}</p>
      )}
    </div>
  );
}

/**
 * Show Scene Component
 * 
 * Renders a detail view based on UI schema.
 * Fetches and displays resource data in read-only format.
 * 
 * @param props - Component props
 * @returns Show scene component
 * 
 * @example
 * ```tsx
 * function UserShow() {
 *   const { id } = useParams();
 *   const { schema, isLoading } = useSchema('users', 'show');
 * 
 *   if (isLoading) return <div>Loading...</div>;
 *   if (!schema) return null;
 * 
 *   return <ShowScene schema={schema} id={id} />;
 * }
 * ```
 */
export function ShowScene({ schema, id, className }: ShowSceneProps) {
  // Fetch resource data
  const { query } = useOne({
    resource: schema.resource,
    id,
  });

  const { data, isLoading, isError } = query;

  /**
   * Render loading state
   */
  if (isLoading) {
    return <ShowSceneLoading />;
  }

  /**
   * Render error state
   */
  if (isError || !data) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load resource data.
        </AlertDescription>
      </Alert>
    );
  }

  const record = data.data;

  try {
    // Render based on layout type
    if (schema.layout?.type === 'tabs' && schema.layout.tabs) {
      return (
        <div className={className}>
          {/* Header with actions */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">{schema.label}</h1>
            <div className="flex gap-2">
              {(schema.actions || []).map((action) => (
                <ActionButton key={action.id} action={action as any} />
              ))}
            </div>
          </div>

          {/* Tabs Layout */}
          <Tabs defaultValue={schema.layout.tabs[0]?.id} className="w-full">
            <TabsList>
              {schema.layout.tabs.map((tab) => (
                <TabsTrigger key={tab.id} value={tab.id}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {schema.layout.tabs.map((tab) => (
              <TabsContent key={tab.id} value={tab.id} className="space-y-6">
                {tab.sections.map((section) => (
                  <Card key={section.id}>
                    <CardHeader>
                      <CardTitle>{section.title}</CardTitle>
                      {section.description && (
                        <p className="text-sm text-muted-foreground">
                          {section.description}
                        </p>
                      )}
                    </CardHeader>
                    <CardContent>
                      <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {section.fields.map((field) => (
                          <FieldDisplay
                            key={field.id}
                            field={field}
                            value={record[field.name]}
                          />
                        ))}
                      </dl>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
            ))}
          </Tabs>
        </div>
      );
    }

    // Sections layout
    if (schema.layout?.type === 'sections' && schema.layout.sections) {
      return (
        <div className={className}>
          {/* Header with actions */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">{schema.label}</h1>
            <div className="flex gap-2">
              {(schema.actions || []).map((action) => (
                <ActionButton key={action.id} action={action as any} />
              ))}
            </div>
          </div>

          {/* Sections */}
          <div className="space-y-6">
            {schema.layout.sections.map((section) => (
              <Card key={section.id}>
                <CardHeader>
                  <CardTitle>{section.title}</CardTitle>
                  {section.description && (
                    <p className="text-sm text-muted-foreground">
                      {section.description}
                    </p>
                  )}
                </CardHeader>
                <CardContent>
                  <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {section.fields.map((field) => (
                      <FieldDisplay
                        key={field.id}
                        field={field}
                        value={record[field.name]}
                      />
                    ))}
                  </dl>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      );
    }

    // Simple layout (all fields in one card)
    if (schema.layout?.fields) {
      return (
        <div className={className}>
          {/* Header with actions */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold">{schema.label}</h1>
            <div className="flex gap-2">
              {(schema.actions || []).map((action) => (
                <ActionButton key={action.id} action={action as any} />
              ))}
            </div>
          </div>

          {/* Simple Card */}
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {schema.layout.fields.map((field) => (
                  <FieldDisplay
                    key={field.id}
                    field={field}
                    value={record[field.name]}
                  />
                ))}
              </dl>
            </CardContent>
          </Card>
        </div>
      );
    }

    // Fallback: no layout defined
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          No layout configuration found for this resource.
        </AlertDescription>
      </Alert>
    );
  } catch (error: any) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to render show view: {error.message}
        </AlertDescription>
      </Alert>
    );
  }
}

/**
 * Show Scene Loading Component
 * 
 * Displays loading skeleton while data is being fetched
 * 
 * @returns Loading skeleton
 */
export function ShowSceneLoading() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Skeleton className="h-8 w-48" />
        <div className="flex gap-2">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-10 w-24" />
        </div>
      </div>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-32" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </CardContent>
      </Card>
    </div>
  );
}
