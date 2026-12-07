import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000";

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("adminToken");

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest =
      error.config?.url === "/api/auth/login";

    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !isLoginRequest &&
      localStorage.getItem("adminToken")
    ) {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminEmail");
      localStorage.removeItem("adminSession");

      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  }
);

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong."
): string {
  if (
    axios.isAxiosError<{
      message?: string;
    }>(error)
  ) {
    if (!error.response) {
      return "Cannot reach the server. Check that the backend is running.";
    }

    if (error.response.status === 401) {
      return "Your session has expired. Please log in again.";
    }

    return (
      error.response.data?.message ||
      fallback
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

export default api;