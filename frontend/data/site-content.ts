import { createServerFn } from "@tanstack/react-start";
import { getRouteApi } from "@tanstack/react-router";
import { staticSiteContent, type SiteContent } from "@/data/content";

/**
 * Loads the approved website content from MySQL. The imports sit inside the handler so the
 * database code stays on the server. If the database cannot be reached the built-in content
 * is shown instead, so the site never goes blank.
 */
export const getSiteContent = createServerFn({ method: "GET" }).handler(
  async (): Promise<SiteContent> => {
    try {
      const [{ getDb }, { loadSiteContent }] = await Promise.all([
        import("@database/connection"),
        import("@backend/api/content"),
      ]);
      return await loadSiteContent(await getDb());
    } catch (error) {
      console.warn("[site content] Showing built-in content; database unavailable:", error);
      return staticSiteContent;
    }
  },
);

const rootApi = getRouteApi("__root__");

/** The approved website content, loaded once by the root route. */
export function useSiteContent(): SiteContent {
  return (rootApi.useLoaderData() as SiteContent | undefined) ?? staticSiteContent;
}
