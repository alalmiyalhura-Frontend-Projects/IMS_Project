/**
 * Route Constants
 * 
 * Centralized route paths for the application.
 * All navigation should use these constants instead of hardcoded strings.
 * 
 * @module constants/routes
 */

/**
 * Authentication Routes
 */
export const AUTH_ROUTES = {
  /** Login page */
  LOGIN: '/auth/login',
  
  /** Forgot password page */
  FORGOT_PASSWORD: '/auth/forgot-password',
  
  /** Reset password page */
  RESET_PASSWORD: '/auth/reset-password',
  
  /** Register page */
  REGISTER: '/auth/register',
} as const;

/**
 * App Routes
 */
export const APP_ROUTES = {
  /** Home/Dashboard */
  HOME: '/',
  
  /** Dashboard */
  DASHBOARD: '/dashboard',
} as const;

/**
 * Resource Routes
 * 
 * Helper functions to generate resource routes
 */
export const RESOURCE_ROUTES = {
  /** List view */
  list: (resource: string) => `/${resource}`,
  
  /** Create view */
  create: (resource: string) => `/${resource}/create`,
  
  /** Edit view */
  edit: (resource: string, id: string | number) => `/${resource}/${id}/edit`,
  
  /** Show/Detail view */
  show: (resource: string, id: string | number) => `/${resource}/${id}`,
  
  /** Analytics view */
  analytics: (resource: string) => `/${resource}/analytics`,
} as const;

/**
 * All public routes (don't require authentication)
 */
export const PUBLIC_ROUTES = [
  AUTH_ROUTES.LOGIN,
  AUTH_ROUTES.REGISTER,
  AUTH_ROUTES.RESET_PASSWORD,
  AUTH_ROUTES.FORGOT_PASSWORD,
] as const;

/**
 * Check if a route is public
 */
export function isPublicRoute(path: string): boolean {
  return PUBLIC_ROUTES.some(route => path.startsWith(route));
}
