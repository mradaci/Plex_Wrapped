import { getSession } from "@/lib/auth/jwt";
import { redirect } from "next/navigation";
import LandingPage from "@/components/landing/LandingPage";

export default async function Home() {
  // Already logged in — send to wrapped
  const session = await getSession();
  if (session) {
    redirect("/wrapped");
  }

  return <LandingPage />;
}
