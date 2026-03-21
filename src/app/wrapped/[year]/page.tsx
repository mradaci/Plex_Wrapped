import { getSession } from "@/lib/auth/jwt";
import { redirect, notFound } from "next/navigation";

interface Props {
  params: Promise<{ year: string }>;
}

export default async function WrappedYearPage({ params }: Props) {
  const { year } = await params;
  const session = await getSession();
  if (!session) redirect("/");

  const yearNum = parseInt(year);
  if (isNaN(yearNum) || yearNum < 2000 || yearNum > new Date().getFullYear()) {
    notFound();
  }

  // TODO Phase 3: render <StoryEngine year={yearNum} userId={session.userId} />
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-black text-[var(--plex-yellow)]">
          {yearNum} Wrapped
        </h1>
        <p className="text-[var(--muted)]">Story experience coming in Phase 3.</p>
        <p className="text-sm text-[var(--muted)]">
          Logged in as user <code className="text-[var(--plex-yellow)]">{session.userId}</code>
        </p>
      </div>
    </div>
  );
}
