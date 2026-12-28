import { LandingPage } from "@/components/LandingPage";
import { pageByPath } from "@/lib/pages";
import { notFound } from "next/navigation";

export default function HomePage() {
  const page = pageByPath("/");
  if (!page) notFound();
  return <LandingPage page={page} />;
}
