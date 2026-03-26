/**
 * Resource Hooks
 *
 * Simplified wrappers around Refine's data hooks with consistent API.
 * Provides type-safe data fetching and mutations with flattened return values.
 *
 * @module hooks/use-resource
 */

export {
  useList,
  useOne,
  useCreate,
  useUpdate,
  useDelete,
  useCustom,
  useCustomMutation,
} from "./use-resource";

export type {
  UseListOptions,
  UseListReturn,
  UseOneOptions,
  UseOneReturn,
  UseCreateReturn,
  UseUpdateReturn,
  UseDeleteReturn,
  UseCustomOptions,
  UseCustomReturn,
  UseCustomMutationReturn,
} from "./use-resource";
