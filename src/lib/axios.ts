import axios from "axios";

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const TOKEN_KEY = "krishihaat.accessToken";

const getStoredToken = () => {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(TOKEN_KEY) || "";
};

const clearStoredToken = () => {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
};

const requestJwtToken = async () => {
  if (typeof window === "undefined") return "";

  const response = await axios.get(
    `${process.env.NEXT_PUBLIC_API_URL}/auth/token`,
    { withCredentials: true }
  );

  const token =
    typeof response.data?.data?.token === "string"
      ? response.data.data.token
      : "";

  if (token) {
    window.localStorage.setItem(TOKEN_KEY, token);
  }

  return token;
};

const getJwtToken = async () => {
  const storedToken = getStoredToken();

  if (storedToken) return storedToken;

  return requestJwtToken();
};

axiosInstance.interceptors.request.use(async (config) => {
  const url = config.url || "";
  const method = (config.method || "get").toLowerCase();
  const isProtected =
    method !== "get" ||
    url.startsWith("/orders") ||
    url.startsWith("/payments") ||
    url.startsWith("/notifications") ||
    url.startsWith("/users") ||
    url.startsWith("/admin") ||
    url.startsWith("/ai") ||
    url.startsWith("/batches/operator") ||
    url.startsWith("/batches/admin") ||
    url.startsWith("/crops") && method !== "get";

  if (!isProtected) return config;

  const token = await getJwtToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as
      | (typeof error.config & { _retry?: boolean })
      | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      clearStoredToken();

      const token = await requestJwtToken();

      if (token) {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return axiosInstance(originalRequest);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;