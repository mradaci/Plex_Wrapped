import { Suspense } from "react";
import CallbackHandler from "./CallbackHandler";

export default function CallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
          <div className="w-12 h-12 border-4 border-[var(--plex-yellow)] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <CallbackHandler />
    </Suspense>
  );
}
