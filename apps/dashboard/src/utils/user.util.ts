/**
 * User Utility
 * 
 * Helper functions for working with user data from storage.
 * Provides convenient access to user properties and permission checking.
 * 
 * @module utils/user
 */

import { authStorage, type StoredUser } from './storage';

/**
 * Get current user from storage
 */
export function getUser(): StoredUser | null {
  return authStorage.getUser();
}

/**
 * Get user ID
 */
export function getUserId(): number | null {
  const user = getUser();
  return user?.id ?? null;
}

/**
 * Get user name
 */
export function getUserName(): string | null {
  const user = getUser();
  return user?.name ?? null;
}

/**
 * Get user email
 */
export function getUserEmail(): string | null {
  const user = getUser();
  return user?.email ?? null;
}

/**
 * Get user role
 */
export function getUserRole(): string | null {
  const user = getUser();
  return user?.role ?? null;
}

/**
 * Get user avatar URL
 */
export function getUserAvatar(): string | null {
  const user = getUser();
  return user?.avatar ?? null;
}

/**
 * Get user permissions
 */
export function getUserPermissions(): string[] {
  const user = getUser();
  return user?.permissions ?? [];
}

/**
 * Get user initials from name
 */
export function getUserInitials(): string {
  const name = getUserName();
  if (!name) return '?';
  
  const parts = name.trim().split(' ');
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return authStorage.isAuthenticated();
}

/**
 * Get user display name (name or email)
 */
export function getUserDisplayName(): string {
  return getUserName() || getUserEmail() || 'User';
}
