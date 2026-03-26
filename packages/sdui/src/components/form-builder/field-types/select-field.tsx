/**
 * Select Field Component
 *
 * Renders select and multiselect dropdown fields.
 * Supports static options, resource-based options, and dynamic API options.
 *
 * @module components/form-builder/field-types/select-field
 */

import { useState, useEffect, useMemo } from "react";

import {
  Select,
  SelectItem,
  SelectValue,
  SelectContent,
  SelectTrigger,
} from "@vivtel/ui/base";
import { useList } from "@/hooks";
import { Label } from"@vivtel/ui/base";
import { Combobox } from "@vivtel/ui/base";
import { FieldRenderProps, FormSelectOption } from "@/types/form-builder.type";
import { useSelectOptions } from "@/hooks/use-select-options";

/**
 * Select Field Component
 *
 * Handles three types of option sources:
 * - static: Options provided directly in field config
 * - resource: Options fetched from a Refine resource
 * - dynamic: Options fetched from a custom API endpoint
 *
 * @param props - Field render props
 * @returns Select field component
 */
export function SelectField({
  field,
  value,
  onChange,
  onBlur,
  error,
  disabled,
  formValues,
}: FieldRenderProps) {
  const [dynamicOptions, setDynamicOptions] = useState<FormSelectOption[]>([]);
  const [isLoadingDynamic, setIsLoadingDynamic] = useState(false);

  // Check if field has dataSource (new format from backend)
  const hasDataSource = !!field.dataSource;

  // Use the new useSelectOptions hook for dataSource fields
  const {
    options: dataSourceOptions,
    total,
    hasMore,
    isLoading: isLoadingDataSource,
    isLoadingMore,
    loadMore,
    setSearch,
  } = useSelectOptions({
    dataSource: field.dataSource,
    valueKey: field.valueKey || "id",
    labelKey: field.labelKey || "name",
    enabled: hasDataSource,
    pageSize: 20,
  });

  // Determine option source type
  const optionsConfig = field.optionsConfig;
  const optionType = hasDataSource
    ? "dataSource"
    : optionsConfig?.type || (field.options ? "static" : "static");

  // Handle static options (backward compatibility with field.options)
  const staticOptions = useMemo(() => {
    if (optionType === "static") {
      return optionsConfig?.staticOptions || field.options || [];
    }
    return [];
  }, [optionType, optionsConfig, field.options]);

  // Handle resource-based options
  const resourceConfig =
    optionType === "resource" ? optionsConfig?.resource : undefined;
  const { data: resourceData, isLoading: isLoadingResource } = useList({
    resource: resourceConfig?.name || "",
    filters: resourceConfig?.filters
      ? Object.entries(resourceConfig.filters).map(([field, value]) => ({
          field,
          operator: "eq" as const,
          value,
        }))
      : [],
    sorters: resourceConfig?.sorters || [
      { field: resourceConfig?.displayField || "name", order: "asc" },
    ],
    pagination: { pageSize: 100 },
    queryOptions: {
      enabled: optionType === "resource" && !!resourceConfig,
    },
  });

  // Transform resource data to options
  const resourceOptions = useMemo((): FormSelectOption[] => {
    if (optionType === "resource" && resourceData && resourceConfig) {
      return resourceData.map((item: any) => ({
        label: item[resourceConfig.displayField],
        value: item[resourceConfig.valueField],
      }));
    }
    return [];
  }, [optionType, resourceData, resourceConfig]);

  // Handle dynamic options
  useEffect(() => {
    if (optionType === "dynamic" && optionsConfig?.dynamic) {
      const fetchDynamicOptions = async () => {
        setIsLoadingDynamic(true);
        try {
          const {
            url,
            method = "GET",
            body,
            headers,
            transform,
          } = optionsConfig.dynamic!;

          const response = await fetch(url, {
            method,
            headers: {
              "Content-Type": "application/json",
              ...headers,
            },
            body: method === "POST" ? JSON.stringify(body) : undefined,
          });

          if (!response.ok) {
            throw new Error(`Failed to fetch options: ${response.statusText}`);
          }

          const data = await response.json();
          const transformedOptions = transform(data);
          setDynamicOptions(transformedOptions);
        } catch (error: Error | any) {
          console.error("Error fetching dynamic options:", error);
          setDynamicOptions([]);
        } finally {
          setIsLoadingDynamic(false);
        }
      };

      fetchDynamicOptions();
    }
  }, [optionType, optionsConfig, formValues]);

  // Get final options based on type
  const options = useMemo((): FormSelectOption[] => {
    switch (optionType) {
      case "dataSource":
        return dataSourceOptions;
      case "static":
        return staticOptions;
      case "resource":
        return resourceOptions;
      case "dynamic":
        return dynamicOptions;
      default:
        return [];
    }
  }, [
    optionType,
    dataSourceOptions,
    staticOptions,
    resourceOptions,
    dynamicOptions,
  ]);

  // Determine loading state
  const isLoading =
    isLoadingDataSource || isLoadingResource || isLoadingDynamic;

  // Determine placeholder
  const placeholder = useMemo(() => {
    if (isLoading) return "Loading...";
    return (
      optionsConfig?.placeholder || field.placeholder || `Select ${field.label}`
    );
  }, [isLoading, optionsConfig, field]);

  // Handle multiselect (placeholder for future implementation)
  const isMultiselect = field.type === "multiselect";
  if (isMultiselect) {
    return (
      <div className="space-y-2">
        <Label htmlFor={field.name}>
          {field.label}
          {field.required && <span className="text-destructive ml-1">*</span>}
        </Label>
        <div className="p-4 border border-dashed border-gray-300 rounded-md">
          <p className="text-sm text-gray-500">
            Multiselect is not yet implemented
          </p>
        </div>
      </div>
    );
  }

  // Use Combobox for dataSource fields (searchable)
  if (hasDataSource) {
    return (
      <div className="space-y-2">
        <Label htmlFor={field.name}>
          {field.label}
          {field.required && <span className="text-destructive ml-1">*</span>}
        </Label>

        <Combobox
          options={dataSourceOptions}
          value={value}
          onValueChange={onChange}
          onSearchChange={setSearch}
          placeholder={placeholder}
          searchPlaceholder={`Search ${field.label.toLowerCase()}...`}
          emptyText={`No ${field.label.toLowerCase()} found.`}
          disabled={disabled || field.readonly}
          isLoading={isLoadingDataSource || isLoadingMore}
          hasMore={hasMore}
          onLoadMore={loadMore}
          total={total}
          className={error ? "border-destructive" : ""}
        />

        {field.description && !error && (
          <p className="text-sm text-muted-foreground">{field.description}</p>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    );
  }

  // Use regular Select for static options
  return (
    <div className="space-y-2">
      <Label htmlFor={field.name}>
        {field.label}
        {field.required && <span className="text-destructive ml-1">*</span>}
      </Label>

      <Select
        value={value?.toString() || ""}
        onValueChange={(val) => {
          // Try to convert to number if it looks like a number
          const numValue = Number(val);
          onChange(isNaN(numValue) ? val : numValue);
        }}
        disabled={disabled || field.readonly || isLoading}
      >
        <SelectTrigger
          className={error ? "border-destructive" : ""}
          onBlur={onBlur}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.length === 0 && !isLoading && (
            <div className="px-2 py-6 text-center text-sm text-muted-foreground">
              No options available
            </div>
          )}
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value.toString()}
              disabled={option.disabled}
            >
              <div className="flex items-center gap-2">
                {option.icon}
                <div>
                  <div>{option.label}</div>
                  {option.description && (
                    <div className="text-xs text-muted-foreground">
                      {option.description}
                    </div>
                  )}
                </div>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {field.description && !error && (
        <p className="text-sm text-muted-foreground">{field.description}</p>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
