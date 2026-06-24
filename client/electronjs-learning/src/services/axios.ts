import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios";
import toast from "react-hot-toast";

const ACCESS_TOKEN_KEY = "accessToken";

interface RefreshResponse {
  success: boolean;
  data: {
    accessToken: string;
  };
}

interface RetryableRequest extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let isRefreshing = false;

type QueueItem = {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
};

let failedQueue: QueueItem[] = [];

const processQueue = (error: unknown, token: string | null = null): void => {
  failedQueue.forEach((item) => {
    if (error) {
      item.reject(error);
    } else if (token) {
      item.resolve(token);
    }
  });
  failedQueue = [];
};

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (!error.response) {
      toast.error("Network error. Please try again.");
      return Promise.reject(error);
    }

    const originalRequest = error.config as RetryableRequest | undefined;

    if (!originalRequest || error.response.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    if (originalRequest.url?.includes("/auth/refresh-token")) {
      const { store } = await import("@/app/store");
      const { logout } = await import("@/features/auth/authSlice");
      store.dispatch(logout());
      toast.error("Session expired. Please login again.");
      window.location.href = "/login";
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const response = await api.post<RefreshResponse>("/auth/refresh-token");
      const newToken = response.data.data.accessToken;
      const { store } = await import("@/app/store");
      const { setCredentials } = await import("@/features/auth/authSlice");
      const currentUser = store.getState().auth.user;

      if (currentUser) {
        store.dispatch(setCredentials({ user: currentUser, accessToken: newToken }));
      } else {
        localStorage.setItem(ACCESS_TOKEN_KEY, newToken);
      }

      processQueue(null, newToken);
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      const { store } = await import("@/app/store");
      const { logout } = await import("@/features/auth/authSlice");
      store.dispatch(logout());
      toast.error("Session expired. Please login again.");
      window.location.href = "/login";
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
