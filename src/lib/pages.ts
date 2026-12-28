import demo from "@/content/pages/demo.json";
import type { LandingPageContent } from "./types";

// Add a new page by importing its JSON file and listing it here.
const pages = [demo] as LandingPageContent[];

export function allPages(): LandingPageContent[] {
  return pages;
}

export function pageBySlug(slug: string): LandingPageContent | undefined {
  return pages.find((page) => page.slug === slug);
}

export function pageByPath(pagePath: string): LandingPageContent | undefined {
  const normalised = pagePath === "" ? "/" : pagePath;
  return pages.find((page) => page.path === normalised);
}

export function extraPagePaths(): string[] {
  return pages.filter((page) => page.path !== "/").map((page) => page.path.replace(/^\//, ""));
}

export function thankYouCopy(pageSlug: string, qualification: string): { title: string; message: string; backHref: string } {
  const page = pageBySlug(pageSlug);
  if (!page) {
    return {
      title: "Thank you.",
      message: "Your details were saved.",
      backHref: "/",
    };
  }
  return {
    title: page.thankYouTitle,
    message:
      qualification === "below_minimum" && page.thankYouBelowMinimum
        ? page.thankYouBelowMinimum
        : page.thankYouMessage,
    backHref: page.path,
  };
}

export function publicPageList(): Array<
  Pick<LandingPageContent, "slug" | "path" | "title" | "status" | "template" | "currency">
> {
  return pages.map(({ slug, path, title, status, template, currency }) => ({
    slug,
    path,
    title,
    status,
    template,
    currency,
  }));
}
