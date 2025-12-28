"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";

export default function AuthInitializer() {
  const { fetchUser, token } = useAuthStore();

  useEffect(() => {
    // Check if we have a token in localStorage but not in state
    const storedToken = localStorage.getItem("token");
    if (storedToken && !token) {
      // Restore token to state and fetch user
      useAuthStore.setState({ token: storedToken });
      fetchUser().catch((error) => {
        console.error("Failed to restore auth state:", error);
      });
    } else if (storedToken && token) {
      // Token exists in both, verify user is loaded
      const { user, isAuthenticated } = useAuthStore.getState();
      if (!user || !isAuthenticated) {
        fetchUser().catch((error) => {
          console.error("Failed to fetch user:", error);
        });
      }
    }
  }, []); // Run once on mount

  return null; // This component doesn't render anything
}

