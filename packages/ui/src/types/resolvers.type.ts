import type { ResolverComponent } from './resolver-component.type';

/**
 * List of resolver functions that determine how component names
 * should be translated into import statements.
 *
 * Resolvers may be provided directly or wrapped inside Promises.
 */
export type Resolvers = Promise<ResolverComponent>[] | ResolverComponent[];
