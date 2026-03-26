'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { cn } from '@utils/cn.util';
import { usePersistFn } from '@hooks/use-persist-fn';

/**
 * Minimal LatLng type for Google Maps
 */
export type LatLngLiteral = {
  /**
   * Latitude coordinate
   */
  lat: number;

  /**
   * Longitude coordinate
   */
  lng: number;
};

/**
 * Generic type for Google Maps instance
 */
export type MapInstance = any;

/**
 * Extend global window with optional Google namespace
 */
declare global {
  interface Window {
    google?: any;
  }
}

/**
 * Marker configuration interface
 */
export interface MarkerData {
  /**
   * Unique identifier for the marker
   */
  id: string;

  /**
   * Marker coordinates
   */
  position: LatLngLiteral;

  /**
   * Optional title displayed on hover
   */
  title?: string;

  /**
   * Optional custom HTML content inside marker
   */
  html?: React.ReactNode;
}

/**
 * GoogleMap component props interface
 */
export interface MapProps {
  /**
   * Custom CSS class for container wrapper
   */
  className?: string;

  /**
   * Initial map center coordinates
   */
  center?: LatLngLiteral;

  /**
   * Initial zoom level
   */
  zoom?: number;

  /**
   * Optional Google Maps style JSON
   */
  styles?: unknown;

  /**
   * Optional map ID for Google Maps platform features
   */
  mapId?: string;

  /**
   * Disable default Google Maps UI controls
   */
  disableDefaultUI?: boolean;

  /**
   * Google Maps API key
   */
  apiKey?: string;

  /**
   * Optional custom base URL for script proxy
   */
  mapsBaseUrl?: string;

  /**
   * Initial markers to render
   */
  markers?: MarkerData[];

  /**
   * Callback when a marker is clicked
   */
  onMarkerClick?: (id: string) => void;

  /**
   * Enable Places Autocomplete search bar
   */
  enableSearch?: boolean;

  /**
   * Callback when a place is selected via search
   */
  onPlaceSelected?: (place: any) => void;

  /**
   * Automatically center map on user location if available
   */
  autoLocate?: boolean;

  /**
   * Show toolbox controls (zoom, recenter, traffic)
   */
  showToolbox?: boolean;
}

/**
 * Build Google Maps script URL with optional proxy
 * @param apiKey - API key for Google Maps
 * @param baseUrl - Optional base URL for proxy
 * @returns Full script URL
 */
function buildMapsUrl({ apiKey, baseUrl }: { apiKey: string; baseUrl?: string }) {
  const root = baseUrl ?? 'https://forge.butterfly-effect.dev';
  const proxy = `${root}/v1/maps/proxy`;
  const params = new URLSearchParams({
    key: apiKey,
    v: 'weekly',
    libraries: 'marker,places,geocoding,geometry',
  });
  return `${proxy}/maps/api/js?${params.toString()}`;
}

/**
 * Dynamically load Google Maps script
 * @param url - Script URL
 */
async function loadMapScript(url: string) {
  await new Promise<void>((resolve, reject) => {
    if (window.google?.maps) return resolve();

    const script = document.createElement('script');
    script.src = url;
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onload = () => {
      resolve();
      script.remove();
    };
    script.onerror = () => reject(new Error('Failed to load Google Maps script'));
    document.head.appendChild(script);
  });
}

/**
 * React GoogleMap component
 */
export function GoogleMap({
  styles,
  apiKey,
  className,
  zoom = 12,
  mapsBaseUrl,
  markers = [],
  onMarkerClick,
  onPlaceSelected,
  disableDefaultUI,
  autoLocate = false,
  showToolbox = true,
  enableSearch = true,
  mapId = 'DEMO_MAP_ID',
  center = { lat: 37.7749, lng: -122.4194 },
}: MapProps) {
  // Container DOM element for map
  const containerRef = useRef<HTMLDivElement>(null);

  //Google Maps instance
  const mapRef = useRef<MapInstance | null>(null);

  //Track all markers added to the map
  const markerObjs = useRef<any[]>([]);

  //Search input state
  const [searchInput, setSearchInput] = useState('');

  //Traffic layer toggle state
  const [trafficOn, setTrafficOn] = useState(false);

  //Reference to Google Maps TrafficLayer
  const trafficLayerRef = useRef<any | null>(null);

  //Resolve API key and base URL from props or environment
  const env = (import.meta as any)?.env ?? {};

  const resolvedApiKey = apiKey ?? env.VITE_FRONTEND_FORGE_API_KEY;
  const resolvedBase = mapsBaseUrl ?? (env.VITE_FRONTEND_FORGE_API_URL as string | undefined);

  // Map options memoized to avoid unnecessary re-renders
  const mapOptions = useMemo(
    () => ({
      center,
      zoom,
      styles,
      mapId,
      disableDefaultUI,
      mapTypeControl: true,
      fullscreenControl: true,
      zoomControl: true,
      streetViewControl: true,
    }),
    [center, zoom, styles, mapId, disableDefaultUI]
  );

  /**
   * Initialize map:
   * - Load script
   * - Create map instance
   * - Attach markers
   * - Setup search autocomplete
   * - Auto-locate user if enabled
   */
  const init = usePersistFn(async () => {
    if (!resolvedApiKey) {
      console.warn('GoogleMap: Missing API key (apiKey prop).');
      return;
    }

    const url = buildMapsUrl({ apiKey: resolvedApiKey, baseUrl: resolvedBase });
    try {
      await loadMapScript(url);
    } catch (e: Error | any) {
      console.error(e);
      return;
    }

    if (!containerRef.current) return;

    mapRef.current = new window.google.maps.Map(containerRef.current, mapOptions);

    // Setup search/autocomplete
    if (enableSearch) {
      const input = document.getElementById('gm-search-input') as HTMLInputElement | null;
      if (input && window.google?.maps?.places?.Autocomplete) {
        const ac = new window.google.maps.places.Autocomplete(input, {
          fields: ['geometry', 'name', 'formatted_address'],
        });
        ac.addListener('place_changed', () => {
          const place = ac.getPlace();
          const loc = place?.geometry?.location;
          if (loc && mapRef.current) {
            mapRef.current.setCenter(loc);
            mapRef.current.setZoom(15);
          }
          onPlaceSelected?.(place);
        });
      }
    }

    // Auto-locate user
    if (autoLocate && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        if (mapRef.current) {
          mapRef.current.setCenter(loc);
          mapRef.current.setZoom(14);

          try {
            new window.google.maps.marker.AdvancedMarkerElement({
              map: mapRef.current,
              position: loc,
              title: 'You are here',
            });
          } catch {
            new window.google.maps.Marker({ map: mapRef.current, position: loc });
          }
        }
      });
    }

    // Add initial markers
    markers.forEach((m) => addMarker(m));
  });

  // Clear all markers from the map
  const clearMarkers = useCallback(() => {
    markerObjs.current.forEach((mk) => {
      try {
        mk.setMap(null);
      } catch {
        // Ignore errors
      }
    });
    markerObjs.current = [];
  }, []);

  /**
   * Add a single marker to the map
   * Supports custom HTML content with AdvancedMarkerElement if available
   */
  const addMarker = useCallback(
    (m: MarkerData) => {
      if (!mapRef.current) return;
      const { position, title, html } = m;

      if (window.google?.maps?.marker?.AdvancedMarkerElement) {
        const opts: any = { map: mapRef.current, position, title };

        if (html) {
          const el = document.createElement('div');
          const root = (React as any).createElement('div', null, html);
          const { createRoot } = require('react-dom/client');
          createRoot(el).render(root);
          opts.content = el;
        }

        const mk = new window.google.maps.marker.AdvancedMarkerElement(opts);
        mk.addListener?.('click', () => onMarkerClick?.(m.id));
        markerObjs.current.push(mk);
      } else {
        const mk = new window.google.maps.Marker({
          map: mapRef.current,
          position,
          title,
        });
        mk.addListener?.('click', () => onMarkerClick?.(m.id));
        markerObjs.current.push(mk);
      }
    },
    [onMarkerClick]
  );

  // Initialize map on mount, cleanup markers on unmount
  useEffect(() => {
    void init();
    return () => clearMarkers();
  }, []);

  // Update markers when prop changes
  useEffect(() => {
    if (!mapRef.current) return;
    clearMarkers();
    markers.forEach((m) => addMarker(m));
  }, [markers, addMarker, clearMarkers]);

  // Toolbox actions
  const toggleTraffic = useCallback(() => {
    if (!mapRef.current) return;
    if (!trafficLayerRef.current) {
      trafficLayerRef.current = new window.google.maps.TrafficLayer();
    }
    const next = !trafficOn;
    setTrafficOn(next);
    trafficLayerRef.current.setMap(next ? mapRef.current : null);
  }, [trafficOn]);

  const recenter = useCallback(() => mapRef.current?.setCenter(center), [center]);
  const zoomIn = useCallback(() => mapRef.current?.setZoom(mapRef.current.getZoom() + 1), []);
  const zoomOut = useCallback(() => mapRef.current?.setZoom(mapRef.current.getZoom() - 1), []);

  // Render map container, toolbox, and search input
  return (
    <div className={cn('relative', className)}>
      <div ref={containerRef} className="w-full h-[500px] rounded-md overflow-hidden" />

      {showToolbox && (
        <div className="absolute right-3 top-3 flex flex-col gap-2 z-10">
          <button className="px-2 py-1 rounded bg-white shadow border text-sm" onClick={zoomIn}>
            +
          </button>
          <button className="px-2 py-1 rounded bg-white shadow border text-sm" onClick={zoomOut}>
            −
          </button>
          <button className="px-2 py-1 rounded bg-white shadow border text-sm" onClick={recenter}>
            Recenter
          </button>
          <button
            className="px-2 py-1 rounded bg-white shadow border text-sm"
            onClick={toggleTraffic}
          >
            {trafficOn ? 'Traffic: On' : 'Traffic: Off'}
          </button>
        </div>
      )}

      {enableSearch && (
        <div className="absolute left-1/2 -translate-x-1/2 top-3 z-10 w-[min(90%,480px)]">
          <input
            id="gm-search-input"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search places..."
            className="w-full rounded border bg-white/95 px-3 py-2 shadow"
          />
        </div>
      )}
    </div>
  );
}

// Backward-compatible export name
export const MapView = GoogleMap;
