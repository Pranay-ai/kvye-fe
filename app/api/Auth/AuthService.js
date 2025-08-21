import api from "../ApiClient";
import { setAccessToken, clearTokens, getAccessToken } from "../TokenStore";

export async function loginUser(email, password) {
  const res = await api.post(
    "/auth/signin",
    { email, password },
    { _skip401Handler: true, _skipAuthHeader: true }
  ); // sets RT cookie
  const { accessToken, user } = res.data || {};
  console.log("Login response:", res.data);
  if (accessToken) setAccessToken(accessToken); // keep AT in memory only
  return { success: true, message: "Login successful", user };
}

export async function logoutUser() {
  try {
    await api.post("/auth/logout", null, {
      _skip401Handler: true,
      _skipAuthHeader: true,
    }); // clear RT cookie
    clearTokens(); // clear AT from memory
    return { success: true, message: "Logout successful" };
  } catch (error) {
    console.error("Logout failed:", error);
    return { success: false, message: "Logout failed" };
  }
}
