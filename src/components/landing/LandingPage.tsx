"use client";

import PlexLoginButton from "./PlexLoginButton";

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[var(--background)] relative overflow-hidden">
      {/* Background gradient orbs */}
      <div
        aria-hidden
        className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: "radial-gradient(circle, #e5a00d 0%, transparent 70%)" }}
      />
      <div
        aria-hidden
        className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: "radial-gradient(circle, #cc7722 0%, transparent 70%)" }}
      />

      <div className="relative z-10 flex flex-col items-center text-center px-6 max-w-2xl mx-auto space-y-8">
        {/* Plex logo mark */}
        <div className="flex items-center gap-3">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden>
            <circle cx="24" cy="24" r="24" fill="#E5A00D" />
            <path
              d="M20 13l15 11-15 11V13z"
              fill="#1a1a1a"
            />
          </svg>
          <span className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
            Plex Wrapped
          </span>
        </div>

        {/* Hero heading */}
        <div className="space-y-4">
          <h1 className="text-5xl sm:text-6xl font-black tracking-tight text-[var(--foreground)] leading-tight">
            Your year in{" "}
            <span className="text-[var(--plex-yellow)]">Plex</span>
          </h1>
          <p className="text-lg sm:text-xl text-[var(--muted)] max-w-lg mx-auto leading-relaxed">
            Discover your top movies, shows, and listening habits from the past
            year — Spotify Wrapped, but for your Plex server.
          </p>
        </div>

        {/* Feature highlights */}
        <div className="grid grid-cols-3 gap-4 text-sm text-[var(--muted)] w-full max-w-sm">
          <div className="flex flex-col items-center gap-2">
            <span className="text-2xl">🎬</span>
            <span>Top Movies</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="text-2xl">📺</span>
            <span>Binge Stats</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="text-2xl">🧠</span>
            <span>Personality</span>
          </div>
        </div>

        {/* CTA */}
        <PlexLoginButton />

        <p className="text-xs text-[var(--muted)]">
          Self-hosted &amp; private. Your data never leaves your server.
        </p>
      </div>
    </main>
  );
}
