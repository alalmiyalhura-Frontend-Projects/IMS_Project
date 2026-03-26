'use client';

import { useCallback, useState } from 'react';

/**
 * Type representing the initial state for `useMap`.
 * Can be either:
 * - A `Map<K, V>` instance
 * - An array of `[key, value]` tuples
 */
export type MapOrEntries<K, V> = Map<K, V> | [K, V][];

/**
 * Actions returned by `useMap` to modify the map state.
 */
export type UseMapActions<K, V> = {
  /**
   * Set a single key/value pair
   */
  set: (key: K, value: V) => void;

  /**
   * Replace the entire map with a new set of entries
   */
  setAll: (entries: MapOrEntries<K, V>) => void;

  /**
   * Remove a single key from the map
   */
  remove: (key: K) => void;

  /**
   * Clear the entire map
   */
  reset: Map<K, V>['clear'];
};

/**
 * The return type of `useMap`.
 * The map itself, minus its original `set`, `clear`, and `delete` methods, and
 * an actions object for controlled modifications.
 */
export type UseMapReturn<K, V> = [Omit<Map<K, V>, 'set' | 'clear' | 'delete'>, UseMapActions<K, V>];

/**
 * React hook for managing a Map state with convenient setter functions.
 * Provides actions to set, setAll, remove, and reset entries.
 *
 * @param initialState - Optional initial state for the map
 * @returns [map, actions] tuple:
 *   - map: Current Map state (without native set/delete/clear to prevent misuse)
 *   - actions: Object with set, setAll, remove, and reset functions
 *
 * @example
 * ```ts
 * const [map, { set, remove, reset }] = useMap<string, number>([['a', 1]]);
 *
 * set('b', 2);       // Adds 'b' => 2
 * remove('a');       // Removes 'a'
 * reset();           // Clears the map
 * ```
 */
export function useMap<K, V>(initialState: MapOrEntries<K, V> = new Map()): UseMapReturn<K, V> {
  // State storing the Map instance
  const [map, setMap] = useState(new Map(initialState));

  // Actions object to safely modify the Map state
  const actions: UseMapActions<K, V> = {
    /**
     * Set a single key/value pair
     */
    set: useCallback((key, value) => {
      setMap((prev) => {
        const copy = new Map(prev);
        copy.set(key, value);
        return copy;
      });
    }, []),

    /**
     * Replace entire map with new entries
     */
    setAll: useCallback((entries) => {
      setMap(() => new Map(entries));
    }, []),

    /**
     * Remove a single key
     */
    remove: useCallback((key) => {
      setMap((prev) => {
        const copy = new Map(prev);
        copy.delete(key);
        return copy;
      });
    }, []),

    /**
     * Reset the map to empty
     */
    reset: useCallback(() => {
      setMap(() => new Map());
    }, []),
  };

  return [map, actions];
}
