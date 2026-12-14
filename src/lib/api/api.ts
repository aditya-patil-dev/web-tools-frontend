import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from "axios";
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
/* ---------------------------------
   Axios Instance (Cookie Auth)
---------------------------------- */
const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  // VERY IMPORTANT
  // allows sending & receiving
  // HTTP-only cookies
  withCredentials: true,
});
/* ---------------------------------
   Request Interceptor
---------------------------------- */
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      const cookies = document.cookie.split("; ");
      const adminToken = cookies.find((row) => row.startsWith("admin_token="))?.split("=")[1];
      const authToken = cookies.find((row) => row.startsWith("auth_token="))?.split("=")[1];
      const currentPath = window.location.pathname;

      // On admin routes, prioritize adminToken; on customer/public routes, prioritize customer authToken!
      const isOnAdminRoute = currentPath.startsWith("/admin") && currentPath !== "/admin-login";
      const token = isOnAdminRoute
        ? (adminToken || authToken)
        : (authToken || adminToken || localStorage.getItem("token"));

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error),
);

/* ---------------------------------
   Response Interceptor
   (handle auth errors)
---------------------------------- */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (typeof window !== "undefined" && error.response?.status === 401) {
      const url = error.config?.url ?? "";
      const currentPath = window.location.pathname;

      // Only redirect to /admin-login if the user is actively navigating an admin route
      // AND an actual /admin API endpoint returned 401.
      // Never redirect for /users/me, public tools, or when already on login/auth pages.
      const isOnAdminPage = currentPath.startsWith("/admin") && currentPath !== "/admin-login";
      const isAdminApiCall = url.includes("/admin");

      if (isOnAdminPage && isAdminApiCall) {
        window.location.href = "/admin-login";
      }
    }
    return Promise.reject(error);
  },
);
/* ---------------------------------
   HTTP Helpers
---------------------------------- */
export const api = {
  get<T>(endpoint: string) {
    return apiClient.get<T>(endpoint).then((res) => res.data);
  },
  post<T>(endpoint: string, body?: unknown) {
    return apiClient.post<T>(endpoint, body).then((res) => res.data);
  },
  put<T>(endpoint: string, body?: unknown) {
    return apiClient.put<T>(endpoint, body).then((res) => res.data);
  },
  patch<T>(endpoint: string, body?: unknown) {
    return apiClient.patch<T>(endpoint, body).then((res) => res.data);
  },
  delete<T>(endpoint: string, body?: unknown) {
    return apiClient
      .delete<T>(endpoint, { data: body })
      .then((res) => res.data);
  },
};
export default apiClient;
