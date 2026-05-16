"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import useAuthStore from "@/store/useAuthStore";
import { registerSchema } from "@/lib/validation/authSchemas";

const formatZodErrors = (zodError) => {
    const fieldErrors = {};

    zodError.issues.forEach((issue) => {
        const field = issue.path[0];
        if (field && !fieldErrors[field]) {
            fieldErrors[field] = issue.message;
        }
    });

    return fieldErrors;
};

export default function RegisterForm({ onSwitch }) {
    const router = useRouter();
    const { register, isRegistering, error: authError, clearError } = useAuthStore();

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [errors, setErrors] = useState({});

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: undefined,
        }));

        clearError();
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const result = registerSchema.safeParse(formData);
        if (!result.success) {
            setErrors(formatZodErrors(result.error));
            return;
        }

        const payload = {
            name: `${result.data.firstName} ${result.data.lastName}`.trim(),
            email: result.data.email,
            password: result.data.password,
        };

        const response = await register(payload);
        if (response.ok) {
            router.push("/dashboard");
        }
    };

    return (
        <form onSubmit={handleSubmit} noValidate>
            <h2 className="text-2xl font-serif font-bold text-slate-900 mb-1">Join Sloth</h2>
            <p className="text-sm text-gray-500 mb-6">Create your free workspace in seconds</p>

            <div className="flex flex-col md:flex-row gap-4">
                <div className="mb-4 flex-1">
                    <label className="block text-xs font-medium text-gray-500 uppercase mb-2">First Name</label>
                    <input
                        className={`w-full px-4 py-3 border rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 ${errors.firstName ? "border-rose-300" : "border-gray-200"}`}
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        placeholder="Ada"
                    />
                    {errors.firstName && <p className="mt-1 text-xs text-rose-500">{errors.firstName}</p>}
                </div>
                <div className="mb-4 flex-1">
                    <label className="block text-xs font-medium text-gray-500 uppercase mb-2">Last Name</label>
                    <input
                        className={`w-full px-4 py-3 border rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 ${errors.lastName ? "border-rose-300" : "border-gray-200"}`}
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        placeholder="Lovelace"
                    />
                    {errors.lastName && <p className="mt-1 text-xs text-rose-500">{errors.lastName}</p>}
                </div>
            </div>

            <div className="mb-4">
                <label className="block text-xs font-medium text-gray-500 uppercase mb-2">Email</label>
                <input
                    className={`w-full px-4 py-3 border rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 ${errors.email ? "border-rose-300" : "border-gray-200"}`}
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                />
                {errors.email && <p className="mt-1 text-xs text-rose-500">{errors.email}</p>}
            </div>

            <div className="mb-4">
                <label className="block text-xs font-medium text-gray-500 uppercase mb-2">Password</label>
                <input
                    className={`w-full px-4 py-3 border rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 ${errors.password ? "border-rose-300" : "border-gray-200"}`}
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min. 6 characters"
                    autoComplete="new-password"
                />
                {errors.password && <p className="mt-1 text-xs text-rose-500">{errors.password}</p>}
            </div>

            <div className="mb-4">
                <label className="block text-xs font-medium text-gray-500 uppercase mb-2">Confirm Password</label>
                <input
                    className={`w-full px-4 py-3 border rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 ${errors.confirmPassword ? "border-rose-300" : "border-gray-200"}`}
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="••••••••"
                    autoComplete="new-password"
                />
                {errors.confirmPassword && <p className="mt-1 text-xs text-rose-500">{errors.confirmPassword}</p>}
            </div>

            {authError && <p className="mb-3 text-xs text-rose-500">{authError}</p>}

            <button
                type="submit"
                disabled={isRegistering}
                className="w-full py-3 bg-gradient-to-br from-indigo-500 to-purple-500 text-white rounded-lg font-semibold shadow-md mt-2 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
            >
                {isRegistering && (
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-30" />
                        <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="3" className="opacity-90" />
                    </svg>
                )}
                {isRegistering ? "Creating account..." : "Create Account"}
            </button>

            <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="text-xs text-gray-400">or</span>
                <div className="flex-1 h-px bg-gray-200" />
            </div>

            <button type="button" className="w-full py-3 bg-white border border-gray-200 rounded-lg text-sm text-slate-700 font-medium flex items-center justify-center gap-3 hover:border-indigo-300">
                <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.35-8.16 2.35-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                Sign up with Google
            </button>

            <p className="text-xs text-gray-500 mt-4">
                By registering you agree to our <a href="#" className="text-indigo-500">Terms of Service</a> &amp; <a href="#" className="text-indigo-500">Privacy Policy</a>.
                <br />
                Already have an account? <a href="#" onClick={e => { e.preventDefault(); onSwitch(); }} className="text-indigo-500 font-medium">Sign in</a>
            </p>
        </form>
    );
}