import { ResolverReturnType } from '@/interfaces/resolver-return-type.interface';

/**
 * describes a resolver function returning one or more
 * resolved component definitions, either synchronously
 * or asynchronously.
 */
export type ResolverComponent = () => ResolverReturnType[] | Promise<ResolverReturnType[]>;
