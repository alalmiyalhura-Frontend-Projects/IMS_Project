/**
 * Map Configuration Constants
 */
export const DEFAULT_MAP_CENTER = {
  lat: parseFloat(import.meta.env.VITE_DEFAULT_MAP_CENTER_LAT || "24.7136"),
  lng: parseFloat(import.meta.env.VITE_DEFAULT_MAP_CENTER_LNG || "46.6753"),
};

export const DEFAULT_MAP_ZOOM = parseInt(import.meta.env.VITE_DEFAULT_MAP_ZOOM || "10", 10);
