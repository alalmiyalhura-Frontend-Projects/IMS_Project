/**
 * Custom Resource Hooks
 *
 * Wrapper hooks around Refine's data hooks that provide a cleaner, more consistent API.
 * These hooks simplify the interface by flattening nested return values and standardizing
 * loading states.
 *
 * @module hooks/useResource
 */

import {
  type MetaQuery,
  type BaseRecord,
  type HttpError,
  type Pagination,
  type CrudFilters,
  type CrudSorting,
  useOne as useRefineOne,
  useList as useRefineList,
  useCreate as useRefineCreate,
  useUpdate as useRefineUpdate,
  useDelete as useRefineDelete,
  useCustom as useRefineCustom,
  useCustomMutation as useRefineCustomMutation,
} from "@refinedev/core";

/**
 * List hook options
 */
export interface UseListOptions<TData extends BaseRecord = BaseRecord> {
  resource: string;
  pagination?: Pagination;
  filters?: CrudFilters;
  sorters?: CrudSorting;
  meta?: MetaQuery;
  queryOptions?: {
    enabled?: boolean;
    onSuccess?: (data: { data: TData[]; total: number }) => void;
    onError?: (error: HttpError) => void;
  };
}

/**
 * List hook return type
 */
export interface UseListReturn<TData extends BaseRecord = BaseRecord> {
  data: TData[];
  total: number;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  error: HttpError | null;
  refetch: () => void;
}

/**
 * useList - Fetch a list of resources
 *
 * Simplified wrapper around Refine's useList that flattens the return structure.
 *
 * @example
 * ```tsx
 * const { data, total, isLoading, refetch } = useList({
 *   resource: "facilities",
 *   pagination: { current: 1, pageSize: 10 },
 * });
 * ```
 */
export function useList<TData extends BaseRecord = BaseRecord>(
  options: UseListOptions<TData>,
): UseListReturn<TData> {
  const result: any = useRefineList<TData>({
    resource: options.resource,
    pagination: options.pagination,
    filters: options.filters,
    sorters: options.sorters,
    meta: options.meta,
    queryOptions: options.queryOptions,
  });

  // Access the query property from the result
  const query = result.query || result.queryResult || result;

  return {
    data: query.data?.data || [],
    total: query.data?.total || 0,
    isLoading: query.isLoading || false,
    isFetching: query.isFetching || false,
    isError: query.isError || false,
    error: query.error || null,
    refetch: query.refetch || (() => {}),
  };
}

/**
 * One hook options
 */
export interface UseOneOptions<TData extends BaseRecord = BaseRecord> {
  resource: string;
  id: string | number;
  meta?: MetaQuery;
  queryOptions?: {
    enabled?: boolean;
    onSuccess?: (data: TData) => void;
    onError?: (error: HttpError) => void;
  };
}

/**
 * One hook return type
 */
export interface UseOneReturn<TData extends BaseRecord = BaseRecord> {
  data: TData | undefined;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  error: HttpError | null;
  refetch: () => void;
}

/**
 * useOne - Fetch a single resource by ID
 *
 * Simplified wrapper around Refine's useOne that flattens the return structure.
 *
 * @example
 * ```tsx
 * const { data, isLoading, refetch } = useOne({
 *   resource: "facilities",
 *   id: 1,
 * });
 * ```
 */
export function useOne<TData extends BaseRecord = BaseRecord>(
  options: UseOneOptions<TData>,
): UseOneReturn<TData> {
  const result: any = useRefineOne<TData>({
    resource: options.resource,
    id: options.id,
    meta: options.meta,
    queryOptions: options.queryOptions,
  });

  // Access the query property from the result
  const query = result.query || result.queryResult || result;

  return {
    data: query.data?.data,
    isLoading: query.isLoading || false,
    isFetching: query.isFetching || false,
    isError: query.isError || false,
    error: query.error || null,
    refetch: query.refetch || (() => {}),
  };
}

/**
 * Create hook return type
 */
export interface UseCreateReturn<TData extends BaseRecord = BaseRecord> {
  mutate: (variables: any) => void;
  mutateAsync: (variables: any) => Promise<any>;
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
  error: HttpError | null;
  data: TData | undefined;
  reset: () => void;
}

/**
 * useCreate - Create a new resource
 *
 * Simplified wrapper around Refine's useCreate.
 *
 * @example
 * ```tsx
 * const { mutate: createFacility, isLoading } = useCreate();
 *
 * createFacility({
 *   resource: "facilities",
 *   values: { name: "New Facility" },
 * });
 * ```
 */
export function useCreate<
  TData extends BaseRecord = BaseRecord,
>(): UseCreateReturn<TData> {
  const result: any = useRefineCreate<TData, HttpError, any>();

  return {
    mutate: result.mutate,
    mutateAsync: result.mutateAsync,
    isLoading: result.isLoading || result.isPending || false,
    isSuccess: result.isSuccess || false,
    isError: result.isError || false,
    error: result.error || null,
    data: result.data?.data,
    reset: result.reset || (() => {}),
  };
}

/**
 * Update hook return type
 */
export interface UseUpdateReturn<TData extends BaseRecord = BaseRecord> {
  mutate: (variables: any) => void;
  mutateAsync: (variables: any) => Promise<any>;
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
  error: HttpError | null;
  data: TData | undefined;
  reset: () => void;
}

/**
 * useUpdate - Update an existing resource
 *
 * Simplified wrapper around Refine's useUpdate.
 *
 * @example
 * ```tsx
 * const { mutate: updateFacility, isLoading } = useUpdate();
 *
 * updateFacility({
 *   resource: "facilities",
 *   id: 1,
 *   values: { name: "Updated Name" },
 * });
 * ```
 */
export function useUpdate<
  TData extends BaseRecord = BaseRecord,
>(): UseUpdateReturn<TData> {
  const result: any = useRefineUpdate<TData, HttpError, any>();

  return {
    mutate: result.mutate,
    mutateAsync: result.mutateAsync,
    isLoading: result.isLoading || result.isPending || false,
    isSuccess: result.isSuccess || false,
    isError: result.isError || false,
    error: result.error || null,
    data: result.data?.data,
    reset: result.reset || (() => {}),
  };
}

/**
 * Delete hook return type
 */
export interface UseDeleteReturn<TData extends BaseRecord = BaseRecord> {
  mutate: (variables: any) => void;
  mutateAsync: (variables: any) => Promise<any>;
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
  error: HttpError | null;
  data: TData | undefined;
  reset: () => void;
}

/**
 * useDelete - Delete a resource
 *
 * Simplified wrapper around Refine's useDelete.
 *
 * @example
 * ```tsx
 * const { mutate: deleteFacility, isLoading } = useDelete();
 *
 * deleteFacility({
 *   resource: "facilities",
 *   id: 1,
 * });
 * ```
 */
export function useDelete<
  TData extends BaseRecord = BaseRecord,
>(): UseDeleteReturn<TData> {
  const result: any = useRefineDelete<TData>();

  return {
    mutate: result.mutate,
    mutateAsync: result.mutateAsync,
    isLoading: result.isLoading || result.isPending || false,
    isSuccess: result.isSuccess || false,
    isError: result.isError || false,
    error: result.error || null,
    data: result.data?.data,
    reset: result.reset || (() => {}),
  };
}

/**
 * Custom query options
 */
export interface UseCustomOptions<TData extends BaseRecord = BaseRecord> {
  url: string;
  method: "get" | "delete" | "head" | "options";
  config?: {
    headers?: Record<string, string>;
    query?: Record<string, any>;
  };
  meta?: MetaQuery;
  queryOptions?: {
    enabled?: boolean;
    onSuccess?: (data: TData) => void;
    onError?: (error: HttpError) => void;
  };
}

/**
 * Custom query return type
 */
export interface UseCustomReturn<TData extends BaseRecord = BaseRecord> {
  data: TData | undefined;
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  error: HttpError | null;
  refetch: () => void;
}

/**
 * useCustom - Make a custom GET request
 *
 * Simplified wrapper around Refine's useCustom that flattens the return structure.
 *
 * @example
 * ```tsx
 * const { data, isLoading, refetch } = useCustom({
 *   url: "/sessions/whoami",
 *   method: "get",
 * });
 * ```
 */
export function useCustom<TData extends BaseRecord = BaseRecord>(
  options: UseCustomOptions<TData>,
): UseCustomReturn<TData> {
  const result: any = useRefineCustom<TData>({
    url: options.url,
    method: options.method,
    config: options.config,
    meta: options.meta,
    queryOptions: options.queryOptions,
  });

  // Access the query property from the result
  const query = result.query || result.queryResult || result;

  return {
    data: query.data?.data,
    isLoading: query.isLoading || false,
    isFetching: query.isFetching || false,
    isError: query.isError || false,
    error: query.error || null,
    refetch: query.refetch || (() => {}),
  };
}

/**
 * Custom mutation return type
 */
export interface UseCustomMutationReturn<
  TData extends BaseRecord = BaseRecord,
> {
  mutate: (variables: any) => void;
  mutateAsync: (variables: any) => Promise<any>;
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
  error: HttpError | null;
  data: TData | undefined;
  reset: () => void;
}

/**
 * useCustomMutation - Make a custom mutation request (POST, PUT, DELETE, PATCH)
 *
 * Simplified wrapper around Refine's useCustomMutation.
 *
 * @example
 * ```tsx
 * const { mutate: revokeSession, isLoading } = useCustomMutation();
 *
 * revokeSession({
 *   url: "/sessions/1/revoke",
 *   method: "post",
 *   values: {},
 * });
 * ```
 */
export function useCustomMutation<
  TData extends BaseRecord = BaseRecord,
>(): UseCustomMutationReturn<TData> {
  const result: any = useRefineCustomMutation<TData, HttpError, any>();

  // Access mutation properties
  const mutation = result.mutation || result;

  return {
    mutate: result.mutate,
    mutateAsync: result.mutateAsync,
    isLoading: mutation.isLoading || mutation.isPending || false,
    isSuccess: mutation.isSuccess || false,
    isError: mutation.isError || false,
    error: mutation.error || null,
    data: mutation.data?.data,
    reset: mutation.reset || (() => {}),
  };
}
