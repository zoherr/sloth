import { create } from "zustand";
import toast from "react-hot-toast";
import axiosInstance from "@/lib/axios";

const extractMessage = (error, fallback) => {
	return (
		error?.response?.data?.message ||
		error?.message ||
		fallback
	);
};

const useAuthStore = create((set) => ({
	user: null,
	error: null,
	isCheckingAuth: false,
	isRegistering: false,
	isLoggingIn: false,
	isLoggingOut: false,

	clearError: () => set({ error: null }),

	checkAuth: async () => {
		set({ isCheckingAuth: true });
		try {
			const response = await axiosInstance.get("/auth/me");
			set({ user: response.data.user, error: null });
			return response.data.user;
		} catch {
			set({ user: null });
			return null;
		} finally {
			set({ isCheckingAuth: false });
		}
	},

	register: async ({ name, email, password }) => {
		set({ isRegistering: true, error: null });
		try {
			const response = await axiosInstance.post("/auth/register", {
				name,
				email,
				password,
			});

			set({ user: response.data.user, error: null });
			toast.success("Account created successfully");
			return { ok: true, user: response.data.user };
		} catch (error) {
			const message = extractMessage(error, "Registration failed");
			set({ error: message });
			toast.error(message);
			return { ok: false, message };
		} finally {
			set({ isRegistering: false });
		}
	},

	login: async ({ email, password }) => {
		set({ isLoggingIn: true, error: null });
		try {
			const response = await axiosInstance.post("/auth/login", {
				email,
				password,
			});

			set({ user: response.data.user, error: null });
			toast.success("Welcome back");
			return { ok: true, user: response.data.user };
		} catch (error) {
			const message = extractMessage(error, "Login failed");
			set({ error: message });
			toast.error(message);
			return { ok: false, message };
		} finally {
			set({ isLoggingIn: false });
		}
	},

	logout: async () => {
		set({ isLoggingOut: true, error: null });
		try {
			await axiosInstance.post("/auth/logout");
			set({ user: null, error: null });
			toast.success("Logged out successfully");
			return { ok: true };
		} catch (error) {
			const message = extractMessage(error, "Logout failed");
			set({ error: message });
			toast.error(message);
			return { ok: false, message };
		} finally {
			set({ isLoggingOut: false });
		}
	},
}));

export default useAuthStore;
