import { getSession } from "@/lib/auth/jwt";
import { redirect } from "next/navigation";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/");
  if (!session.isAdmin) redirect("/wrapped");

  // TODO Phase 1: render full admin dashboard
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-black text-[var(--plex-yellow)]">Admin Panel</h1>
        <p className="text-[var(--muted)]">Full admin UI coming in Phase 1.</p>
      </div>
    </div>
  );
}
