/**
 * Base options shared by many component resolvers.
 */
export interface BaseResolverOptions {
  /**
   * When `true`, automatically adds a prefix to every resolved component.
   * When a string is provided, it is used as the prefix.
   */
  prefix?: boolean | string;
}
