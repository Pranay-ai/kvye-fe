// ApiClient.js
import axios from "axios";
import { getAccessToken, setAccessToken, clearTokens } from "./TokenStore.js";
import store from "../store"; // import store directly (so we can dispatch)
import { setUser } from "../store/userSlice.js";

const api = axios.create({
  baseURL: "http://localhost:3000",
  withCredentials: true,
  timeout: 15000,
});

// ---- Request: attach Authorization unless explicitly skipped
api.interceptors.request.use((config) => {
  if (!config._skipAuthHeader) {
    const at = getAccessToken();
    if (at) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${at}`;
    }
  }
  return config;
});

// ---- Single-flight refresh
let refreshPromise = null;
async function refreshOnce() {
  if (!refreshPromise) {
    refreshPromise = api
      .post("/auth/refresh", null, {
        _skip401Handler: true,
        _skipAuthHeader: true,
      })
      .then((r) => {
        const at = r.data?.accessToken;
        const user = r.data?.user;
        if (at) {
          setAccessToken(at);
        }
        if (user) {
          store.dispatch(setUser(user)); // <-- set user here
        }
        return { at, user };
      })
      .finally(() => (refreshPromise = null));
  }
  return refreshPromise;
}

// ---- Response: handle token setting and 401 retry
api.interceptors.response.use(
  (res) => {
    // Always check if response contains an accessToken and set it
    const accessToken = res.data?.accessToken;
    const user = res.data?.user;
    if (accessToken) {
      setAccessToken(accessToken);
    }
    if (user) {
      store.dispatch(setUser(user)); // <-- also set user here
    }
    return res;
  },
  async (error) => {
    const original = error.config || {};

    // Skip 401 handling if explicitly requested
    if (original._skip401Handler || error?.response?.status !== 401) {
      return Promise.reject(error);
    }

    // Prevent infinite retry loops
    if (original._retry) {
      clearTokens();
      return Promise.reject(error);
    }
    original._retry = true;

    try {
      const refreshData = await refreshOnce();
      original.headers = original.headers || {};
      original.headers.Authorization = `Bearer ${refreshData.at}`;
      return api(original);
    } catch (e) {
      clearTokens();
      return Promise.reject(e);
    }
  }
);

export default api;
