import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { authAPI } from "@/lib/api";
import toast from "react-hot-toast";

interface User {
  id: number;
  username: string;
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  is_staff?: boolean;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (data: {
    username: string;
    email: string;
    password: string;
    password2: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
  }) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  updateProfile: (data: {
    email?: string;
    first_name?: string;
    last_name?: string;
    phone?: string;
  }) => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,

      login: async (username: string, password: string) => {
        set({ isLoading: true });
        try {
          const response = await authAPI.login({ username, password });
          
          // Log the response for debugging
          console.log("Login response:", response.data);
          
          // Handle different possible response structures
          // Django REST Framework SimpleJWT returns {access: "...", refresh: "..."}
          const accessToken = response.data?.access || response.data?.access_token || response.data?.token;
          
          if (!accessToken) {
            console.error("Response structure:", JSON.stringify(response.data, null, 2));
            throw new Error("No access token received from server. Response: " + JSON.stringify(response.data));
          }
          
          localStorage.setItem("token", accessToken);
          
          // Set token first
          set({ token: accessToken, isLoading: false });
          
          // Then fetch user data
          try {
            await get().fetchUser();
            toast.success("Login successful!");
          } catch (fetchError: any) {
            console.error("Failed to fetch user after login:", fetchError);
            // Don't clear the token if fetch fails - user might still be logged in
            toast.error("Login successful but failed to load user data. Please refresh the page.");
          }
        } catch (error: any) {
          set({ isLoading: false });
          // Handle field-specific errors from backend
          let message = "Login failed";
          if (error.response?.data) {
            const errorData = error.response.data;
            // Check for field-specific errors (username or password)
            if (errorData.username && Array.isArray(errorData.username)) {
              message = errorData.username[0];
            } else if (errorData.username && typeof errorData.username === 'string') {
              message = errorData.username;
            } else if (errorData.password && Array.isArray(errorData.password)) {
              message = errorData.password[0];
            } else if (errorData.password && typeof errorData.password === 'string') {
              message = errorData.password;
            } else if (errorData.detail) {
              message = errorData.detail;
            } else if (errorData.message) {
              message = errorData.message;
            } else if (typeof errorData === 'string') {
              message = errorData;
            }
          } else if (error.message) {
            message = error.message;
          }
          toast.error(message);
          throw error;
        }
      },

      register: async (data) => {
        set({ isLoading: true });
        try {
          await authAPI.register(data);
          set({ isLoading: false });
          toast.success("Registration successful! Please login.");
        } catch (error: any) {
          set({ isLoading: false });
          const message =
            error.response?.data?.message ||
            error.response?.data?.username?.[0] ||
            "Registration failed";
          toast.error(message);
          throw error;
        }
      },

      logout: () => {
        localStorage.removeItem("token");
        set({ user: null, token: null, isAuthenticated: false });
        toast.success("Logged out successfully");
      },

      fetchUser: async () => {
        const token = localStorage.getItem("token");
        if (!token) {
          set({ user: null, token: null, isAuthenticated: false });
          return;
        }

        try {
          const response = await authAPI.me();
          if (response.data) {
            set({
              user: response.data,
              token,
              isAuthenticated: true,
            });
          } else {
            throw new Error("No user data received");
          }
        } catch (error: any) {
          console.error("Failed to fetch user:", error);
          // Only clear if it's a 401 (unauthorized) - token is invalid
          if (error.response?.status === 401) {
            localStorage.removeItem("token");
            set({ user: null, token: null, isAuthenticated: false });
          } else {
            // For other errors, keep the token but mark as not authenticated
            // This allows retry without losing the token
            set({ isAuthenticated: false });
          }
          throw error;
        }
      },

      updateProfile: async (data) => {
        set({ isLoading: true });
        try {
          // Clean up empty strings - convert to undefined for optional fields
          const cleanedData: any = {};
          if (data.email !== undefined && data.email !== "") cleanedData.email = data.email;
          if (data.first_name !== undefined && data.first_name !== "") cleanedData.first_name = data.first_name;
          if (data.last_name !== undefined && data.last_name !== "") cleanedData.last_name = data.last_name;
          if (data.phone !== undefined && data.phone !== "") cleanedData.phone = data.phone;
          
          const response = await authAPI.updateProfile(cleanedData);
          set({
            user: response.data,
            isLoading: false,
          });
          toast.success("Profile updated successfully!");
        } catch (error: any) {
          set({ isLoading: false });
          
          // Extract error messages from response
          let errorMessage = "Failed to update profile";
          if (error.response?.data) {
            const errors = error.response.data;
            
            // Handle field-specific errors
            const fieldErrors: string[] = [];
            Object.keys(errors).forEach((key) => {
              if (Array.isArray(errors[key])) {
                fieldErrors.push(`${key}: ${errors[key].join(", ")}`);
              } else if (typeof errors[key] === "string") {
                fieldErrors.push(`${key}: ${errors[key]}`);
              } else if (typeof errors[key] === "object") {
                fieldErrors.push(`${key}: ${JSON.stringify(errors[key])}`);
              }
            });
            
            if (fieldErrors.length > 0) {
              errorMessage = fieldErrors.join("; ");
            } else if (errors.message) {
              errorMessage = errors.message;
            } else if (errors.detail) {
              errorMessage = errors.detail;
            }
          } else if (error.message) {
            errorMessage = error.message;
          }
          
          console.error("Profile update error:", error.response?.data || error);
          toast.error(errorMessage);
          throw error;
        }
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

