/**
 * useSelectOptions Hook
 * 
 * Fetches options for select/multiselect fields from dynamic data sources.
 * Handles filtering, caching, and error states.
 * 
 * @module sdui/hooks/useSelectOptions
 */

import { useList } from '@/hooks/use-resource';
import { parseDataSource } from '@/utils/data-source-parser.util';
import { useMemo, useState, useCallback, useRef, useEffect } from 'react';

/**
 * Hook options
 */
export interface UseSelectOptionsOptions {
  /** Data source string (e.g., 'users?role=inspector') */
  dataSource?: string;
  /** Key for option value (default: 'id') */
  valueKey?: string;
  /** Key for option label (default: 'name') */
  labelKey?: string;
  /** Enable fetching (default: true) */
  enabled?: boolean;
  /** Page size (default: 20) */
  pageSize?: number;
}

/**
 * Select option format
 */
export interface SelectOption {
  value: string | number;
  label: string;
  [key: string]: any;
}

/**
 * useSelectOptions Hook
 * 
 * Fetches and formats options for select fields from dynamic data sources.
 * Automatically parses filters from dataSource query parameters.
 * Supports infinite scroll with proper accumulation.
 * 
 * @param options - Hook options
 * @returns Options array, loading state, and pagination controls
 * 
 * @example
 * ```tsx
 * function InspectorSelect() {
 *   const { 
 *     options, 
 *     isLoading, 
 *     loadMore, 
 *     hasMore,
 *     setSearch 
 *   } = useSelectOptions({
 *     dataSource: 'users?role=inspector',
 *     valueKey: 'id',
 *     labelKey: 'full_name',
 *   });
 * 
 *   return (
 *     <Combobox
 *       options={options}
 *       onSearchChange={setSearch}
 *       onLoadMore={loadMore}
 *       hasMore={hasMore}
 *       isLoading={isLoading}
 *     />
 *   );
 * }
 * ```
 */
export function useSelectOptions(options: UseSelectOptionsOptions) {
  const {
    dataSource,
    valueKey = 'id',
    labelKey = 'name',
    enabled = true,
    pageSize = 20,
  } = options;

  // State for pagination and search
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [accumulatedOptions, setAccumulatedOptions] = useState<SelectOption[]>([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  
  // Ref to track if we're currently fetching
  const isFetchingRef = useRef(false);
  const lastSearchRef = useRef('');

  // Parse data source to extract resource and filters
  const parsed = useMemo(() => 
    dataSource ? parseDataSource(dataSource) : null,
    [dataSource]
  );

  // Memoize filters to prevent infinite loops
  const filters = useMemo(() => {
    const baseFilters = parsed?.filters || [];
    
    // Add search filter if provided
    if (searchQuery && searchQuery.trim()) {
      return [
        ...baseFilters,
        {
          field: 'search',
          operator: 'eq' as const,
          value: searchQuery.trim(),
        }
      ];
    }
    
    return baseFilters;
  }, [parsed?.filters, searchQuery]);

  // Fetch data using Refine's useList
  const { data, total, isLoading, isFetching, isError, error } = useList({
    resource: parsed?.resource || '',
    filters,
    pagination: {
      currentPage,
      pageSize,
    },
    queryOptions: {
      enabled: enabled && !!parsed?.resource,
    },
  });

  // Update fetching ref
  isFetchingRef.current = isFetching || isLoading;

  // Format current page data into select options
  const currentPageOptions: SelectOption[] = useMemo(() => 
    (data || []).map((item: any) => ({
      value: item[valueKey],
      label: item[labelKey] || item[valueKey] || 'Unknown',
      ...item,
    })),
    [data, valueKey, labelKey]
  );

  // Accumulate options when new data arrives - use useEffect instead of useMemo
  useEffect(() => {
    if (currentPageOptions.length > 0) {
      // If search changed, reset accumulated options
      if (lastSearchRef.current !== searchQuery) {
        lastSearchRef.current = searchQuery;
        setAccumulatedOptions(currentPageOptions);
        setIsLoadingMore(false);
        return;
      }

      setAccumulatedOptions(prev => {
        if (currentPage === 1) {
          // First page - replace all
          setIsLoadingMore(false);
          return currentPageOptions;
        } else {
          // Subsequent pages - append new options, avoiding duplicates
          const existingIds = new Set(prev.map(opt => opt.value));
          const newOptions = currentPageOptions.filter(opt => !existingIds.has(opt.value));
          setIsLoadingMore(false);
          return [...prev, ...newOptions];
        }
      });
    } else if (!isLoading && !isFetching) {
      setIsLoadingMore(false);
    }
  }, [currentPageOptions, currentPage, searchQuery, isLoading, isFetching]);

  // Calculate if there are more items to load
  const hasMore = useMemo(() => {
    return total ? total > accumulatedOptions.length : false;
  }, [total, accumulatedOptions.length]);

  // Load more handler with debouncing
  const loadMore = useCallback(() => {
    if (hasMore && !isFetchingRef.current && !isLoadingMore) {
      setIsLoadingMore(true);
      setCurrentPage(prev => prev + 1);
    }
  }, [hasMore, isLoadingMore]);

  // Search handler - resets pagination
  const setSearch = useCallback((search: string) => {
    setSearchQuery(search);
    setCurrentPage(1);
    setAccumulatedOptions([]);
  }, []);

  return {
    options: accumulatedOptions,
    total: total || 0,
    hasMore,
    isLoading: (isLoading || isFetching) && currentPage === 1,
    isLoadingMore: isLoadingMore && currentPage > 1,
    isError,
    error,
    loadMore,
    setSearch,
    currentPage,
  };
}
