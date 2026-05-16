"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import useAuthStore from "@/store/useAuthStore";

export default function AuthContext({
    children,
}: {
    children: React.ReactNode;
}) {
    const {
        checkAuth,
        isCheckingAuth,
        user,
    } = useAuthStore();

    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        const initAuth = async () => {
            const userData = await checkAuth();

            const publicRoutes = [
                "/",
                "/register",
            ];

            if (userData) {
                if (publicRoutes.includes(pathname)) {
                    router.replace("/dashboard");
                }
            } else {
                if (!publicRoutes.includes(pathname)) {
                    router.replace("/");
                }
            }
        };

        initAuth();
    }, [pathname]);

    if (isCheckingAuth) {
        return (
            <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
                <div className="flex items-center gap-3 text-sm font-medium">
                    <svg
                        className="w-5 h-5 animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden
                    >
                        <circle
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="3"
                            className="opacity-30"
                        />
                        <path
                            d="M22 12a10 10 0 0 1-10 10"
                            stroke="currentColor"
                            strokeWidth="3"
                            className="opacity-90"
                        />
                    </svg>

                    Checking your session...
                </div>
            </div>
        );
    }

    return children;
}