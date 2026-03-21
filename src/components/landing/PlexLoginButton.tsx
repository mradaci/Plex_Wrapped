"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type LoginState = "idle" | "loading" | "waiting" | "error";

export default function PlexLoginButton() {
  const [state, setState] = useState<LoginState>("idle");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async () => {
    setState("loading");
    setError("");

    try {
      // 1. Request a PIN from Plex
      const pinRes = await fetch("/api/auth/plex-pin", { method: "POST" });
      if (!pinRes.ok) throw new Error("Failed to start login");
      const { pinId, authUrl } = await pinRes.json();

      // Store pinId for the callback page to use
      sessionStorage.setItem("plexPinId", String(pinId));

      // 2. Open Plex auth in the same tab
      setState("waiting");
      window.location.href = authUrl;

      // After Plex auth, Plex redirects to /callback?code=...
      // The callback page polls /api/auth/plex-callback?pinId=...
    } catch (err) {
      setState("error");
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        onClick={handleLogin}
        disabled={state === "loading" || state === "waiting"}
        className="flex items-center gap-3 px-8 py-4 rounded-full font-bold text-black text-lg transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
        style={{
          background: state === "idle" ? "#e5a00d" : "#c4880b",
          boxShadow: "0 0 32px rgba(229, 160, 13, 0.3)",
        }}
        onMouseEnter={(e) => {
          if (state === "idle") (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 0 48px rgba(229, 160, 13, 0.5)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 0 32px rgba(229, 160, 13, 0.3)";
        }}
      >
        {state === "loading" && (
          <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
        )}
        {state === "waiting" && (
          <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
        )}
        {state === "idle" && (
          <svg width="20" height="20" viewBox="0 0 48 48" fill="none" aria-hidden>
            <circle cx="24" cy="24" r="24" fill="currentColor" fillOpacity="0.15" />
            <path d="M20 13l15 11-15 11V13z" fill="currentColor" />
          </svg>
        )}
        {state === "idle" && "Sign in with Plex"}
        {state === "loading" && "Connecting…"}
        {state === "waiting" && "Waiting for Plex…"}
      </button>

      {state === "error" && (
        <p className="text-red-400 text-sm">{error}</p>
      )}
    </div>
  );
}
