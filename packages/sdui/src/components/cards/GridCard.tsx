/**
 * Grid Card Component
 *
 * Renders a card for grid view with data formatted based on schema fields.
 * Displays key fields in a readable format.
 *
 * @module sdui/components/cards/GridCard
 */

import { useNavigate } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@vivtel/ui/base";
import { Badge } from "@vivtel/ui/base";
import { SchemaField } from "../../core/types";
import { formatFieldValue } from "../../utils/formatters";
import type { FrontendColumnSchema } from '../../types/frontend-schema.types';

export interface GridCardProps {
  item: any;
  fields: FrontendColumnSchema[];
  resource: string;
  onClick?: (item: any) => void;
  rowActions?: any[];
  permissions?: any;
}

/**
 * Grid Card Component
 */
export function GridCard({ item, fields, resource, onClick, rowActions, permissions }: GridCardProps) {
  const navigate = useNavigate();

  // Get the first few important fields to display
  const displayFields = fields.filter(
    (field) => field.visible !== false && field.field !== "id"
  ).slice(0, 6);

  // Find a title field (name, title, label, etc.)
  const titleField = fields.find(
    (field) =>
      field.field === "name" ||
      field.field === "title" ||
      field.field === "label" ||
      field.field === "incident_id" ||
      field.field === "facility_name"
  );

  // Find status field for badge
  const statusField = fields.find(
    (field) => field.field === "status" || field.field === "severity"
  );

  const handleClick = () => {
    if (onClick) {
      onClick(item);
    } else {
      // Default: navigate to detail view
      navigate(`/${resource}/${item.id}`);
    }
  };

  const getStatusVariant = (status: string): any => {
    const statusLower = status?.toLowerCase();
    if (statusLower === "active" || statusLower === "resolved" || statusLower === "completed") {
      return "default";
    }
    if (statusLower === "pending" || statusLower === "in_progress") {
      return "secondary";
    }
    if (statusLower === "critical" || statusLower === "high") {
      return "destructive";
    }
    return "outline";
  };

  return (
    <Card
      className="hover:shadow-lg transition-all cursor-pointer hover:border-primary/50"
      onClick={handleClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg font-semibold line-clamp-2">
            {titleField ? formatFieldValue(item[titleField.field], titleField as any) : `#${item.id}`}
          </CardTitle>
          {statusField && item[statusField.field] && (
            <Badge variant={getStatusVariant(item[statusField.field])}>
              {formatFieldValue(item[statusField.field], statusField as any)}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {displayFields.map((field) => {
          const value = item[field.field];
          if (!value || field.field === titleField?.field || field.field === statusField?.field) {
            return null;
          }

          return (
            <div key={field.id} className="flex justify-between items-start text-sm">
              <span className="text-muted-foreground font-medium min-w-[100px]">
                {field.label}:
              </span>
              <span className="text-right flex-1 truncate">
                {formatFieldValue(value, field as any)}
              </span>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
