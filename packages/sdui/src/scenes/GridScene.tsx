/**
 * Grid Scene Component - Fully Refactored
 *
 * Renders grid/card views with ALL features from backend schema:
 * - Grid cards with custom fields
 * - Filters (all types)
 * - Search with debounce
 * - Quick filters
 * - Actions
 * - Widgets (metrics)
 * - Breadcrumbs
 * - Empty state
 * - Permission-based UI
 * - Auto-refresh
 * - Pagination
 *
 * @module sdui/scenes/GridScene
 */

import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { useList } from '@refinedev/core';
import { Card, CardContent } from "@vivtel/ui/base";
import { Alert, AlertDescription } from "@vivtel/ui/base";
import { AlertCircle, Home, ChevronRight, RefreshCw } from 'lucide-react';
import { MetricWidget } from '../components/widgets/MetricWidget';
import { FilterRenderer } from '../components/filters/FilterRenderer';
import { useCustomMutation } from '@refinedev/core';
import { Skeleton } from "@vivtel/ui/base";
import { ActionButton } from '../components/actions/ActionButton';
import { GridCard } from '../components/cards/GridCard';
import type { FrontendUISchema } from '../types/frontend-schema.types';
import { Input } from "@vivtel/ui/base";
import { Badge } from "@vivtel/ui/base";
import { Button } from "@vivtel/ui/base";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@vivtel/ui/base";

export interface GridSceneProps {
  schema: FrontendUISchema;
  className?: string;
}

export function GridScene({ schema, className }: GridSceneProps) {
  const navigate = useNavigate();
  const [filterValues, setFilterValues] = useState<Record<string, any>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeQuickFilter, setActiveQuickFilter] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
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

  const { query: { data, isLoading, isError } } = useList({
    resource: schema.resource,
    filters: Object.entries(filters)
      .filter(([_, value]) => value !== undefined && value !== null && value !== '')
      .map(([key, value]) => ({
        field: key,
        operator: 'eq' as const,
        value,
      })),
    pagination: {
      pageSize: schema.table?.pagination?.pageSize || 20,
    },
    queryOptions: {
      queryKey: ['grid', schema.resource, refreshKey],
    },
  });

  const handleFilterChange = (key: string, value: unknown) => {
    setFilterValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleQuickFilter = (label: string) => {
    if (activeQuickFilter === label) {
      setActiveQuickFilter(null);
    } else {
      setActiveQuickFilter(label);
    }
  };

  const handleRefresh = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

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

  const renderActions = () => {
    const actions = (schema.actions || []).filter(
      (action) => {
        // Check permissions
        if (action.key === 'create' && !schema.permissions?.canCreate) return false;
        if (action.key === 'export' && !schema.permissions?.canExport) return false;
        return true;
      }
    );

    if (actions.length === 0) return null;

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

  const renderFilters = () => {
    if (!schema.filters || schema.filters.length === 0) return null;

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

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>Failed to load data. Please try again.</AlertDescription>
      </Alert>
    );
  }

  const hasData = data?.data && data.data.length > 0;

  return (
    <div className={className}>
      {/* Breadcrumbs */}
      {renderBreadcrumbs()}

      {/* Header */}
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">{schema.label}</h1>
          <div className="flex items-center gap-3">
            {renderSearch()}
            {renderActions()}
          </div>
        </div>

        {/* Quick Filters */}
        {renderQuickFilters()}
      </div>

      {/* Widgets */}
      {schema.widgets && schema.widgets.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {schema.widgets
            .filter((widget) => widget.type === 'metric')
            .map((widget) => (
              <MetricWidget key={widget.id} widget={widget as any} />
            ))}
        </div>
      )}

      {/* Filters */}
      {renderFilters()}

      {/* Grid */}
      {!hasData && !isLoading ? (
        renderEmptyState()
      ) : isLoading ? (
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
          {data?.data?.map((item: any) => (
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
      )}
    </div>
  );
}
