import { LandingPage } from "@/components/LandingPage";
import { extraPagePaths, pageByPath } from "@/lib/pages";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return extraPagePaths().map((slug) => ({ slug }));
}

export default async function ExtraPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = pageByPath(`/${slug}`);
  if (!page) notFound();
  return <LandingPage page={page} />;
}
