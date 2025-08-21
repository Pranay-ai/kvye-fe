// components/ProtectedRoute.js
"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAccessToken } from "../api/TokenStore";
import api from "../api/ApiClient";

const ProtectedRoute = ({ children, redirectTo = "/login" }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return; // Skip if not mounted
    const checkAuth = async () => {
      try {
        const token = getAccessToken();

        if (token) {
          // We have a token in memory, assume it's valid
          setIsAuthenticated(true);
          setIsLoading(false);
          return;
        }

        console.log("No token in memory, trying to refresh...");

        // No token in memory, try to refresh from httpOnly cookie
        await api.post("/auth/refresh", null, {
          _skip401Handler: true,
          _skipAuthHeader: true,
        });

        // Check if refresh gave us a token (interceptor should have set it)
        const newToken = getAccessToken();
        console.log(
          "New token after refresh:",
          newToken ? "Token received" : "No token"
        );

        if (newToken) {
          setIsAuthenticated(true);
        } else {
          console.log("No token received, redirecting to login");
          router.push(redirectTo);
        }
      } catch (error) {
        console.error("Authentication check failed:", error);
        console.error("Error details:", {
          status: error.response?.status,
          data: error.response?.data,
          message: error.message,
        });
        router.push(redirectTo);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [router, redirectTo, isMounted]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return isAuthenticated ? children : null;
};

export default ProtectedRoute;

// Usage Examples:

// In your dashboard layout:
// app/dashboard/layout.js
/*
import ProtectedRoute from '../../components/ProtectedRoute';

export default function DashboardLayout({ children }) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow">
          <h1>Dashboard</h1>
        </nav>
        <main>{children}</main>
      </div>
    </ProtectedRoute>
  );
}
*/

// Or wrap individual pages:
// app/profile/page.js
/*
import ProtectedRoute from '../components/ProtectedRoute';

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <div>Your profile content</div>
    </ProtectedRoute>
  );
}
*/
