/**
 * Device Utility
 * 
 * Helper functions for device information and FCM token management.
 * 
 * @module utils/device
 */

import { localStorage } from './local-storage.util';

/**
 * Device info storage key
 */
const DEVICE_INFO_KEY = 'device-info';

/**
 * FCM token storage key
 */
const FCM_TOKEN_KEY = 'fcm-token';

/**
 * Device information interface
 */
export interface DeviceInfo {
  type: 'web' | 'mobile' | 'tablet' | 'desktop';
  os: string;
  browser: string;
  version: string;
  userAgent: string;
}

/**
 * Get device type
 */
export function getDeviceType(): 'web' | 'mobile' | 'tablet' | 'desktop' {
  const ua = navigator.userAgent;
  
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    return 'tablet';
  }
  
  if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
    return 'mobile';
  }
  
  return 'desktop';
}

/**
 * Get operating system
 */
export function getOS(): string {
  const ua = navigator.userAgent;
  
  if (ua.indexOf('Win') !== -1) return 'Windows';
  if (ua.indexOf('Mac') !== -1) return 'MacOS';
  if (ua.indexOf('Linux') !== -1) return 'Linux';
  if (ua.indexOf('Android') !== -1) return 'Android';
  if (ua.indexOf('like Mac') !== -1) return 'iOS';
  
  return 'Unknown';
}

/**
 * Get browser name
 */
export function getBrowser(): string {
  const ua = navigator.userAgent;
  
  if (ua.indexOf('Firefox') !== -1) return 'Firefox';
  if (ua.indexOf('SamsungBrowser') !== -1) return 'Samsung Browser';
  if (ua.indexOf('Opera') !== -1 || ua.indexOf('OPR') !== -1) return 'Opera';
  if (ua.indexOf('Trident') !== -1) return 'Internet Explorer';
  if (ua.indexOf('Edge') !== -1) return 'Edge';
  if (ua.indexOf('Chrome') !== -1) return 'Chrome';
  if (ua.indexOf('Safari') !== -1) return 'Safari';
  
  return 'Unknown';
}

/**
 * Get browser version
 */
export function getBrowserVersion(): string {
  const ua = navigator.userAgent;
  const browser = getBrowser();
  
  let match;
  
  switch (browser) {
    case 'Chrome':
      match = ua.match(/Chrome\/(\d+)/);
      break;
    case 'Firefox':
      match = ua.match(/Firefox\/(\d+)/);
      break;
    case 'Safari':
      match = ua.match(/Version\/(\d+)/);
      break;
    case 'Edge':
      match = ua.match(/Edge\/(\d+)/);
      break;
    default:
      return 'Unknown';
  }
  
  return match ? match[1] : 'Unknown';
}

/**
 * Get complete device information
 */
export function getDeviceInfo(): DeviceInfo {
  return {
    type: getDeviceType(),
    os: getOS(),
    browser: getBrowser(),
    version: getBrowserVersion(),
    userAgent: navigator.userAgent,
  };
}

/**
 * Save device info to storage
 */
export function saveDeviceInfo(): void {
  const info = getDeviceInfo();
  localStorage.set(DEVICE_INFO_KEY, info);
}

/**
 * Get saved device info from storage
 */
export function getSavedDeviceInfo(): DeviceInfo | null {
  return localStorage.get<DeviceInfo>(DEVICE_INFO_KEY);
}

/**
 * Get device ID (generated from device info)
 */
export function getDeviceId(): string {
  const info = getDeviceInfo();
  const str = `${info.type}-${info.os}-${info.browser}-${info.version}`;
  
  // Simple hash function
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  
  return Math.abs(hash).toString(36);
}

/**
 * Get FCM token from storage
 */
export function getFCMToken(): string | null {
  return localStorage.get<string>(FCM_TOKEN_KEY);
}

/**
 * Save FCM token to storage
 */
export function saveFCMToken(token: string): void {
  localStorage.set(FCM_TOKEN_KEY, token);
}

/**
 * Remove FCM token from storage
 */
export function removeFCMToken(): void {
  localStorage.remove(FCM_TOKEN_KEY);
}

/**
 * Get timezone
 */
export function getTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * Get locale
 */
export function getLocale(): string {
  return navigator.language || 'en-US';
}

/**
 * Check if device is online
 */
export function isOnline(): boolean {
  return navigator.onLine;
}

/**
 * Get screen resolution
 */
export function getScreenResolution(): string {
  return `${window.screen.width}x${window.screen.height}`;
}

/**
 * Get viewport size
 */
export function getViewportSize(): string {
  return `${window.innerWidth}x${window.innerHeight}`;
}
