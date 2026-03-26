/**
 * List Scene Component - Fully Refactored
 *
 * Renders list/table views with ALL features from backend schema:
 * - Table with columns, sorting, pagination, selection
 * - Filters (text, select, multiselect, daterange, switch)
 * - Search with debounce
 * - Quick filters
 * - Actions (primary, dropdown with sub-actions)
 * - Row actions (with dividers and confirmations)
 * - Bulk actions
 * - Widgets (metrics)
 * - Breadcrumbs
 * - Empty state
 * - Permission-based UI
 * - Column visibility toggle
 * - Auto-refresh
 * - View mode toggle (list/grid)
 *
 * @module sdui/scenes/ListScene
 */

import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import type { CrudFilter } from "@refinedev/core";
import { useTable } from "@refinedev/react-table";
import { useList } from "@refinedev/core";
import { getCoreRowModel } from "@tanstack/react-table";
import { 
  AlertCircle, 
  LayoutGrid, 
  LayoutList,
  RefreshCw,
  Home,
  ChevronRight,
} from "lucide-react";

import {
  executeBulkAction,
} from "../utils/actionExecutor";
import {
  schemaToTableConfig,
  validateTableConfig,
  convertFiltersToRefineFormat,
} from "../mappers/schemaToTableConfig";
import { Button } from "@vivtel/ui/base";
import { useCustomMutation } from "@refinedev/core";
import { Alert, AlertDescription } from "@vivtel/ui/base";
import type { FrontendUISchema, FrontendActionSchema } from '../types/frontend-schema.types';
import { MetricWidget } from "../components/widgets/MetricWidget";
import { DataTable } from  "@vivtel/ui/refine";
import { ToggleGroup, ToggleGroupItem } from "@vivtel/ui/base";
import { FilterRenderer } from "../components/filters/FilterRenderer";
import { Card, CardContent } from "@vivtel/ui/base";
import { Skeleton } from "@vivtel/ui/base";
import { ActionButton } from "../components/actions/ActionButton";
import { GridCard } from "../components/cards/GridCard";
import { Input } from "@vivtel/ui/base";
import { Badge } from "@vivtel/ui/base";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@vivtel/ui/base";

/**
 * List scene props
 */
export interface ListSceneProps {
  /** UI schema (transformed to frontend format) */
  schema: FrontendUISchema;
  /** Additional CSS classes */
  className?: string;
}

/**
 * List Scene Component
 *
 * Renders a dynamic table/list view based on UI schema.
 * Integrates with refine's data fetching and the DataTable component.
 *
 * @param props - Component props
 * @returns List scene component
 */
export function ListScene({ schema, className }: ListSceneProps) {
  const navigate = useNavigate();
  const [filterValues, setFilterValues] = useState<Record<string, any>>({});
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeQuickFilter, setActiveQuickFilter] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Use refine's custom mutation hook for API actions
  const { mutateAsync } = useCustomMutation();

  // Debounce search
  useEffect(() => {
    const debounce = schema.search?.debounce || 300;
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, debounce);

    return () => clearTimeout(timer);
  }, [searchQuery, schema.search?.debounce]);

  // Auto-refresh
  useEffect(() => {
    if (schema.refresh?.enabled && schema.refresh?.interval) {
      const interval = setInterval(() => {
        setRefreshKey(prev => prev + 1);
      }, schema.refresh.interval);

      return () => clearInterval(interval);
    }
  }, [schema.refresh]);

  try {
    // Convert schema to table configuration
    const tableConfig = schemaToTableConfig(schema);

    // Validate configuration
    if (!validateTableConfig(tableConfig)) {
      return (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Invalid table configuration. Please check the schema.
          </AlertDescription>
        </Alert>
      );
    }

    // Build filters
    const filters: Record<string, any> = { ...filterValues };
    
    // Add search filter
    if (debouncedSearch && schema.search?.enabled) {
      filters.search = debouncedSearch;
    }

    // Add quick filter
    if (activeQuickFilter) {
      const quickFilter = schema.quickFilters?.find(qf => qf.label === activeQuickFilter);
      if (quickFilter) {
        Object.assign(filters, quickFilter.filters);
      }
    }

    // Convert filters to refine format
    const refineFilters: CrudFilter[] = convertFiltersToRefineFormat(
      tableConfig.filters,
      filters,
    ).map((filter) => ({
      field: filter.field,
      operator: filter.operator as any,
      value: filter.value,
    }));

    // Use refine's useTable hook
    const table = useTable({
      refineCoreProps: {
        resource: schema.resource,
        filters: {
          permanent: refineFilters,
        },
        pagination: {
          currentPage: 1,
          pageSize: schema.table?.pagination?.pageSize || tableConfig.pageSize,
        },
        sorters: {
          initial: schema.table?.sorting?.defaultSort
            ? Array.isArray(schema.table.sorting.defaultSort)
              ? [
                  {
                    field: schema.table.sorting.defaultSort[0],
                    order: schema.table.sorting.defaultSort[1],
                  },
                ]
              : [
                  {
                    field: schema.table.sorting.defaultSort.field,
                    order: schema.table.sorting.defaultSort.order,
                  },
                ]
            : tableConfig.defaultSort
            ? Array.isArray(tableConfig.defaultSort)
              ? [
                  {
                    field: tableConfig.defaultSort[0],
                    order: tableConfig.defaultSort[1],
                  },
                ]
              : [
                  {
                    field: tableConfig.defaultSort.field,
                    order: tableConfig.defaultSort.order,
                  },
                ]
            : [],
        },
        queryOptions: {
          queryKey: ['list', schema.resource, refreshKey],
        },
      },
      columns: tableConfig.columns,
      getCoreRowModel: getCoreRowModel(),
    });

    // Fetch data for grid view
    const { query: { data: gridData, isLoading: isGridLoading } } = useList({
      resource: schema.resource,
      filters: refineFilters,
      queryOptions: {
        enabled: viewMode === 'grid',
        queryKey: ['grid', schema.resource, refreshKey],
      },
    });

    /**
     * Handle filter change
     */
    const handleFilterChange = (key: string, value: unknown) => {
      setFilterValues((prev) => ({
        ...prev,
        [key]: value,
      }));
    };

    /**
     * Handle quick filter
     */
    const handleQuickFilter = (label: string) => {
      if (activeQuickFilter === label) {
        setActiveQuickFilter(null);
      } else {
        setActiveQuickFilter(label);
      }
    };

    /**
     * Handle refresh
     */
    const handleRefresh = useCallback(() => {
      setRefreshKey(prev => prev + 1);
    }, []);

    /**
     * Handle bulk action
     */
    const handleBulkAction = async (action: FrontendActionSchema) => {
      const selectedIds = selectedRows.map((row) => row.id);
      await executeBulkAction(action as any, selectedIds, navigate, mutateAsync);
      setSelectedRows([]);
    };

    /**
     * Render breadcrumbs
     */
    const renderBreadcrumbs = () => {
      if (!schema.breadcrumbs?.items || schema.breadcrumbs.items.length === 0) {
        return null;
      }

      return (
        <Breadcrumb className="mb-4">
          <BreadcrumbList>
            {schema.breadcrumbs.items.map((item, index) => (
              <div key={index} className="flex items-center">
                {index > 0 && (
                  <BreadcrumbSeparator>
                    <ChevronRight className="h-4 w-4" />
                  </BreadcrumbSeparator>
                )}
                <BreadcrumbItem>
                  {index === schema.breadcrumbs!.items.length - 1 ? (
                    <BreadcrumbPage>{item.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink href={item.url}>
                      {item.icon === 'home' && <Home className="h-4 w-4 mr-1" />}
                      {item.label}
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
              </div>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      );
    };

    /**
     * Render search
     */
    const renderSearch = () => {
      if (!schema.search?.enabled) {
        return null;
      }

      return (
        <Input
          type="text"
          placeholder={schema.search.placeholder || 'Search...'}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-sm"
        />
      );
    };

    /**
     * Render quick filters
     */
    const renderQuickFilters = () => {
      if (!schema.quickFilters || schema.quickFilters.length === 0) {
        return null;
      }

      return (
        <div className="flex flex-wrap gap-2 mb-4">
          {schema.quickFilters.map((qf) => (
            <Badge
              key={qf.label}
              variant={activeQuickFilter === qf.label ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => handleQuickFilter(qf.label)}
            >
              {qf.label}
            </Badge>
          ))}
        </div>
      );
    };

    /**
     * Render action buttons
     */
    const renderActions = () => {
      const actions = (schema.actions || []).filter(
        (action) => {
          // Check permissions
          if (action.key === 'create' && !schema.permissions?.canCreate) return false;
          if (action.key === 'export' && !schema.permissions?.canExport) return false;
          return true;
        }
      );

      if (actions.length === 0) {
        return null;
      }

      return (
        <div className="flex gap-2">
          {/* Refresh button */}
          {schema.refresh?.enabled && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRefresh}
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          )}
          
          {actions.map((action) => (
            <ActionButton key={action.id} action={action as any} />
          ))}
        </div>
      );
    };

    /**
     * Render filters
     */
    const renderFilters = () => {
      if (!schema.filters || schema.filters.length === 0) {
        return null;
      }

      return (
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {schema.filters.map((filter) => (
                <FilterRenderer
                  key={filter.id}
                  filter={filter as any}
                  value={filterValues[filter.field]}
                  onChange={(value: unknown) => handleFilterChange(filter.field, value)}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      );
    };

    /**
     * Render empty state
     */
    const renderEmptyState = () => {
      if (!schema.emptyState) {
        return (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No data found</p>
          </div>
        );
      }

      return (
        <div className="text-center py-12">
          <div className="flex justify-center mb-4">
            {/* Icon would go here */}
          </div>
          <h3 className="text-lg font-semibold mb-2">{schema.emptyState.title}</h3>
          <p className="text-muted-foreground">{schema.emptyState.description}</p>
        </div>
      );
    };

    /**
     * Render error state
     */
    if (table.refineCore.tableQuery.isError) {
      return (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load data. Please try again.
          </AlertDescription>
        </Alert>
      );
    }

    const hasData = table.refineCore.tableQuery.data?.data && table.refineCore.tableQuery.data.data.length > 0;

    return (
      <div className={className}>
        {/* Breadcrumbs */}
        {renderBreadcrumbs()}

        {/* Header with title, search, and actions */}
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">{schema.label}</h1>
            <div className="flex items-center gap-3">
              {renderSearch()}
              <ToggleGroup 
                type="single" 
                value={viewMode} 
                onValueChange={(value: string) => value && setViewMode(value as 'list' | 'grid')}
              >
                <ToggleGroupItem value="list" aria-label="List view">
                  <LayoutList className="h-4 w-4" />
                </ToggleGroupItem>
                <ToggleGroupItem value="grid" aria-label="Grid view">
                  <LayoutGrid className="h-4 w-4" />
                </ToggleGroupItem>
              </ToggleGroup>
              {renderActions()}
            </div>
          </div>

          {/* Quick Filters */}
          {renderQuickFilters()}
        </div>

        {/* Widgets (Stats Cards) */}
        {schema.widgets && schema.widgets.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {schema.widgets
              .filter((widget) => widget.type === "metric")
              .map((widget) => (
                <MetricWidget key={widget.id} widget={widget as any} />
              ))}
          </div>
        )}

        {/* Filters */}
        {renderFilters()}

        {/* Content */}
        {!hasData && !table.refineCore.tableQuery.isLoading ? (
          renderEmptyState()
        ) : viewMode === 'grid' ? (
          /* Grid View */
          isGridLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-4 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {gridData?.data?.map((item: any) => (
                <GridCard
                  key={item.id}
                  item={item}
                  fields={schema.table?.columns || []}
                  resource={schema.resource}
                  rowActions={schema.table?.rowActions}
                  permissions={schema.permissions}
                />
              ))}
            </div>
          )
        ) : (
          /* List View */
          <div className="border-0 shadow-sm rounded-lg overflow-hidden">
            <DataTable 
              table={table}
            />
          </div>
        )}

        {/* Bulk Actions */}
        {selectedRows.length > 0 && schema.permissions?.canBulkDelete && (
          <div className="mt-4 flex gap-2">
            {(schema.actions || [])
              .filter((action) => action.key?.includes('bulk'))
              .map((action) => (
                <Button
                  key={action.id}
                  variant={action.variant as any}
                  onClick={() => handleBulkAction(action)}
                >
                  {action.label} ({selectedRows.length})
                </Button>
              ))}
          </div>
        )}
      </div>
    );
  } catch (error: any) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to render list: {error.message}
        </AlertDescription>
      </Alert>
    );
  }
}
