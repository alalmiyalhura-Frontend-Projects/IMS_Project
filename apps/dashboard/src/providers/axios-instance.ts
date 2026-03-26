import axios from "axios";

import { authStorage } from "@/utils/storage";
import { AUTH_ROUTES } from "@/constants/routes.constant";
import { API_CONFIG, PUBLIC_ENDPOINTS, isPublicEndpoint, AUTH_ENDPOINTS } from "@/constants/api.constant";
import { 
  getOS,
  getBrowser,
  getDeviceType, 
  getDeviceId, 
  getFCMToken, 
  getTimezone, 
  getLocale,
} from "@/utils/device.util";

export const axiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token and device headers
axiosInstance.interceptors.request.use(
  (config) => {
    // Check if the current request is to a public endpoint
    const isPublic = config.url ? isPublicEndpoint(config.url) : false;

    // Add authentication token if not a public endpoint
    if (!isPublic) {
      const token = authStorage.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    
    // Add device information headers
    config.headers['X-Device-Type'] = getDeviceType();
    config.headers['X-Device-Id'] = getDeviceId();
    config.headers['X-Device-OS'] = getOS();
    config.headers['X-Device-Browser'] = getBrowser();
    
    // Add FCM token if available
    const fcmToken = getFCMToken();
    if (fcmToken) {
      config.headers['X-FCM-Token'] = fcmToken;
    }
    
    // Add timezone and locale
    config.headers['X-Timezone'] = getTimezone();
    config.headers['X-Locale'] = getLocale();
    
    // Add app version if available
    const appVersion = import.meta.env.VITE_APP_VERSION;
    if (appVersion) {
      config.headers['X-App-Version'] = appVersion;
    }
    
    // Add request ID for tracking
    config.headers['X-Request-Id'] = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: any) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't tried to refresh yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return axiosInstance(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const token = authStorage.getToken();
        if (!token) {
          throw new Error("No token available");
        }

        // Try to refresh the token
        const response = await axios.post(
          `${API_CONFIG.BASE_URL}${AUTH_ENDPOINTS.REFRESH_TOKEN}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const { data } = response.data;
        const newToken = data.token;

        // Update token using storage utility
        authStorage.setToken(newToken);

        // Process queued requests
        processQueue(null, newToken);

        // Retry the original request with new token
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        processQueue(refreshError, null);
        authStorage.clearAuth();
        window.location.href = AUTH_ROUTES.LOGIN;
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
