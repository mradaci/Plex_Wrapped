"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"polling" | "error">("polling");
  const [errorMsg, setErrorMsg] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const attemptsRef = useRef(0);
  const MAX_ATTEMPTS = 60; // 60 × 2s = 2 minutes timeout

  useEffect(() => {
    const pinId =
      searchParams.get("pinId") ?? sessionStorage.getItem("plexPinId");
    if (!pinId) {
      setStatus("error");
      setErrorMsg("No PIN ID found. Please try logging in again.");
      return;
    }

    const poll = async () => {
      attemptsRef.current += 1;
      if (attemptsRef.current > MAX_ATTEMPTS) {
        clearInterval(intervalRef.current!);
        setStatus("error");
        setErrorMsg("Login timed out. Please try again.");
        return;
      }

      try {
        const res = await fetch(`/api/auth/plex-callback?pinId=${pinId}`);
        const data = await res.json();

        if (data.status === "authorized") {
          clearInterval(intervalRef.current!);
          sessionStorage.removeItem("plexPinId");
          router.replace("/wrapped");
        } else if (data.status === "pending") {
          // Keep polling
        } else {
          clearInterval(intervalRef.current!);
          setStatus("error");
          setErrorMsg(data.error ?? "Authentication failed.");
        }
      } catch {
        clearInterval(intervalRef.current!);
        setStatus("error");
        setErrorMsg("Network error. Please try again.");
      }
    };

    poll();
    intervalRef.current = setInterval(poll, 2000);
    return () => clearInterval(intervalRef.current!);
  }, [searchParams, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
      <div className="text-center space-y-4">
        {status === "polling" ? (
          <>
            <div className="w-12 h-12 border-4 border-[var(--plex-yellow)] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-[var(--foreground)] text-lg">
              Completing sign in with Plex…
            </p>
            <p className="text-[var(--muted)] text-sm">
              You can close the Plex window once authorized.
            </p>
          </>
        ) : (
          <>
            <p className="text-red-400 text-lg font-medium">
              Authentication failed
            </p>
            <p className="text-[var(--muted)] text-sm">{errorMsg}</p>
            <a
              href="/"
              className="inline-block mt-4 px-6 py-2 rounded-full bg-[var(--plex-yellow)] text-black font-semibold hover:bg-[var(--plex-yellow-dark)] transition-colors"
            >
              Try again
            </a>
          </>
        )}
      </div>
    </div>
  );
}
