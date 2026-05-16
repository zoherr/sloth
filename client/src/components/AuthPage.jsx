"use client"
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import useAuthStore from "@/store/useAuthStore";

const slothQuotes = [
  "Take it slow, stay organized.",
  "One note at a time.",
  "Clarity lives in simplicity.",
];

export default function AuthPage() {
  const router = useRouter();
  const { checkAuth, isCheckingAuth, user } = useAuthStore();
  const [mode, setMode] = useState("login");
  const [quoteIdx] = useState(0);

  return (
    <div className="min-h-screen bg-slate-900 flex font-sans overflow-hidden relative">

      <div className="hidden md:block absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-indigo-500/10 pointer-events-none" />
      <div className="hidden md:block absolute -bottom-20 -right-16 w-[340px] h-[340px] rounded-full bg-purple-500/10 pointer-events-none" />

      <div className="hidden md:flex md:flex-1 flex-col justify-between p-14 bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-800 relative overflow-hidden">
        <div className="brand-mark">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-lg shadow-lg">🦥</div>
          <span className="font-serif text-2xl font-bold text-white">Sloth</span>
        </div>

        <div className="flex-1 flex flex-col justify-center py-10">
          <p className="text-xs tracking-widest uppercase text-indigo-400 mb-5 font-medium">Note Management</p>
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-white mb-6">Think slow,<br /><em className="italic text-indigo-200">capture fast.</em></h1>
          <p className="text-sm text-slate-400 max-w-md font-light">Sloth is your unhurried space to write, organize, and revisit your thoughts — no rush, no clutter.</p>
          <div className="flex flex-wrap gap-2 mt-8">
            <span className="bg-indigo-900/30 border border-indigo-800 text-indigo-200 text-xs px-3 py-1 rounded-full">📋 Kanban Boards</span>
            <span className="bg-indigo-900/30 border border-indigo-800 text-indigo-200 text-xs px-3 py-1 rounded-full">🗒 Rich Notes</span>
            <span className="bg-indigo-900/30 border border-indigo-800 text-indigo-200 text-xs px-3 py-1 rounded-full">👥 Team Sharing</span>
            <span className="bg-indigo-900/30 border border-indigo-800 text-indigo-200 text-xs px-3 py-1 rounded-full">🔍 Instant Search</span>
          </div>
        </div>

        <div className="text-sm text-slate-500 italic font-serif">"{slothQuotes[quoteIdx]}"</div>
      </div>
      <div className="w-full md:w-[480px] min-h-screen bg-white flex flex-col justify-center p-14 relative">
        <div className="flex bg-gray-100 rounded-lg p-1 gap-1 mb-10">
          <button
            type="button"
            className={`flex-1 py-2 text-sm font-medium rounded-md ${mode === "login" ? "bg-white text-slate-900 shadow" : "text-gray-500"}`}
            onClick={() => setMode("login")}
          >Sign In</button>
          <button
            type="button"
            className={`flex-1 py-2 text-sm font-medium rounded-md ${mode === "register" ? "bg-white text-slate-900 shadow" : "text-gray-500"}`}
            onClick={() => setMode("register")}
          >Create Account</button>
        </div>

        <div className="transition duration-300 ease-out" key={mode}>
          {mode === "login"
            ? <LoginForm onSwitch={() => setMode("register")} />
            : <RegisterForm onSwitch={() => setMode("login")} />
          }
        </div>
      </div>
    </div>
  );
}