/**
 * Relation Field Component
 * 
 * Renders select fields for foreign key relationships.
 * Automatically fetches options from the related resource.
 * 
 * Note: This component is maintained for backward compatibility.
 * New implementations should use SelectField with optionsConfig type 'resource'.
 * 
 * @module components/form-builder/field-types/relation-field
 */

import { useList } from "@/hooks";
import { Label } from"@vivtel/ui/base";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@vivtel/ui/base";
import { FieldRenderProps } from "@/types/form-builder.type";

/**
 * Relation Field Component
 * 
 * @param props - Field render props
 * @returns Relation field component
 */
export function RelationField({
  field,
  value,
  onChange,
  onBlur,
  error,
  disabled,
}: FieldRenderProps) {
  const relation = field.relation;

  if (!relation) {
    return (
      <div className="space-y-2">
        <Label>{field.label}</Label>
        <div className="p-4 border border-dashed border-red-300 rounded-md">
          <p className="text-sm text-red-500">
            Relation configuration is missing
          </p>
        </div>
      </div>
    );
  }

  // Fetch related resource options
  const { data: options, isLoading } = useList({
    resource: relation.resource,
    filters: relation.filters ? Object.entries(relation.filters).map(([field, value]) => ({
      field,
      operator: "eq" as const,
      value,
    })) : [],
    sorters: relation.sorters || [{ field: relation.displayField, order: "asc" }],
    pagination: { pageSize: 100 },
  });

  return (
    <div className="space-y-2">
      <Label htmlFor={field.name}>
        {field.label}
        {field.required && <span className="text-destructive ml-1">*</span>}
      </Label>
      
      <Select
        value={value?.toString() || ""}
        onValueChange={(val) => {
          // Convert to number if valueField is typically numeric (id)
          const numValue = Number(val);
          onChange(isNaN(numValue) ? val : numValue);
        }}
        disabled={disabled || field.readonly || isLoading}
      >
        <SelectTrigger 
          className={error ? "border-destructive" : ""}
          onBlur={onBlur}
        >
          <SelectValue 
            placeholder={
              isLoading 
                ? "Loading..." 
                : relation.placeholder || `Select ${field.label}`
            } 
          />
        </SelectTrigger>
        <SelectContent>
          {options.length === 0 && !isLoading && (
            <div className="px-2 py-6 text-center text-sm text-muted-foreground">
              No options available
            </div>
          )}
          {options.map((option: any) => (
            <SelectItem
              key={option[relation.valueField]}
              value={option[relation.valueField].toString()}
            >
              {option[relation.displayField]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      
      {field.description && !error && (
        <p className="text-sm text-muted-foreground">{field.description}</p>
      )}
      
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
}
