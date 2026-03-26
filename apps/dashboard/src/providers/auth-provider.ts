import type { AuthProvider } from "@refinedev/core";

import { authStorage } from "@/utils/storage";
import { axiosInstance } from "./axios-instance";
import { AUTH_ENDPOINTS } from "@/constants/api.constant";
import { AUTH_ROUTES } from "@/constants/routes.constant";
import { getUser, isAuthenticated } from "@/utils/user.util";

/**
 * Authentication Provider Implementation
 */
export const authProvider: AuthProvider = {
  /**
   * Handles user login
   * 
   * @param credentials - User email, password, and optional remember flag
   * @returns Success/failure result with redirect path or error message
   */
  login: async ({ email, password, remember }) => {
    try {
      const response = await axiosInstance.post(AUTH_ENDPOINTS.LOGIN, {
        email,
        password,
        remember: remember || false,
      });

      const { data } = response.data;
      const { token, user, remember_token } = data;

      if (token) {
        // Store token and user using storage utility
        authStorage.setToken(token);
        authStorage.setUser(user);
        
        // Store remember token if provided
        if (remember_token) {
          authStorage.setRememberToken(remember_token);
        }

        // Change app locale to user's preferred locale if available and supported
        // if (user.locale && isLanguageSupported(user.locale)) {
        //   try {
        //     await i18nProvider.changeLocale(user.locale);
        //   } catch (error: Error | any) {
        //     console.error("Failed to change locale:", error);
        //   }
        // }

        return {
          success: true,
          redirectTo: "/",
        };
      }
    } catch (error: any) {
      return {
        success: false,
        error: {
          name: "LoginError",
          message: error.response?.data?.message || "Invalid email or password",
        },
      };
    }

    return {
      success: false,
      error: {
        name: "LoginError",
        message: "Invalid email or password",
      },
    };
  },

  /**
   * Handles user logout
   * 
   * Revokes the current token on the backend and clears local storage
   * 
   * @returns Success result with redirect to login page
   */
  logout: async () => {
    try {
      // Backend logout endpoint revokes the current token
      await axiosInstance.post(AUTH_ENDPOINTS.LOGOUT);
    } catch (error: Error | any) {
      console.error("Logout error:", error);
    } finally {
      // Clear all auth data using storage utility
      authStorage.clearAuth();
    }

    return {
      success: true,
      redirectTo: AUTH_ROUTES.LOGIN,
    };
  },

  /**
   * Checks if user is authenticated
   * 
   * Verifies the token by calling the /auth/me endpoint.
   * If token is invalid or expired, clears local storage and redirects to login.
   * Also syncs the app locale with user's preferred locale.
   * 
   * @returns Authentication status with optional redirect
   */
  check: async () => {
    if (isAuthenticated()) {
      try {
        // Verify token with backend
        const response = await axiosInstance.get(AUTH_ENDPOINTS.ME);
        const user = response.data?.data;
        
        // Sync locale with user preference if available and supported
        // if (user?.locale && isLanguageSupported(user.locale)) {
        //   try {
        //     const currentLocale = i18nProvider.getLocale();
            
        //     // Only change if different from current locale
        //     if (currentLocale !== user.locale) {
        //       await i18nProvider.changeLocale(user.locale);
        //     }
        //   } catch (error: Error | any) {
        //     console.error("Failed to sync locale:", error);
        //   }
        // }
        
        return {
          authenticated: true,
        };
      } catch (error: Error | any) {
        // Token is invalid or expired - clear storage
        authStorage.clearAuth();
        return {
          authenticated: false,
          redirectTo: AUTH_ROUTES.LOGIN,
        };
      }
    }

    return {
      authenticated: false,
      redirectTo: AUTH_ROUTES.LOGIN,
    };
  },

  /**
   * Gets user permissions from stored user data
   * 
   * This is called by Refine's usePermissions hook.
   * 
   * @returns Array of permission strings in dot notation
   */
  getPermissions: async () => {
    const user = getUser();
    return user?.permissions || [];
  },

  /**
   * Gets user identity from stored user data
   * 
   * This is called by Refine's useGetIdentity hook.
   * 
   * @returns User identity object or null
   */
  getIdentity: async () => {
    const user = getUser();
    
    if (user) {
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        role: user.role,
      };
    }
    
    return null;
  },

  /**
   * Handles authentication errors
   * 
   * Called when an API request returns an authentication error.
   * Automatically logs out user and redirects to login on 401 errors.
   * 
   * @param error - The error object from the API request
   * @returns Error handling instructions for Refine
   */
  onError: async (error) => {
    console.error("Auth error:", error);
    
    if (error.response?.status === 401) {
      return {
        logout: true,
        redirectTo: AUTH_ROUTES.LOGIN,
        error: {
          message: "Session expired. Please login again.",
          name: "Unauthorized",
        },
      };
    }

    return { error };
  },

  /**
   * Handles forgot password request
   * 
   * Sends a password reset email to the user.
   * 
   * @param params - Object containing the user's email
   * @returns Success/failure result with optional error message
   */
  forgotPassword: async ({ email }) => {
    try {
      await axiosInstance.post(AUTH_ENDPOINTS.FORGOT_PASSWORD, {
        email,
      });

      return {
        success: true,
        successNotification: {
          message: "Password reset email sent successfully",
          description: "Please check your email for instructions to reset your password.",
          type: "success",
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          name: "ForgotPasswordError",
          message: error.response?.data?.message || "Failed to send password reset email",
        },
      };
    }
  },
};
