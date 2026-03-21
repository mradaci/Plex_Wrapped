import { redirect } from "next/navigation";

// Default to current year
export default function WrappedRoot() {
  const year = new Date().getFullYear();
  redirect(`/wrapped/${year}`);
}
