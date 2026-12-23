// load-query.ts
// Volgens officiële Sanity Astro guide: https://www.sanity.io/docs/developer-guides/sanity-astro-blog
import { type QueryParams } from "sanity";
import { getSecret } from "astro:env/server";
import { sanityClient } from "sanity:client";
import { isVisualEditing } from "./visual-editing";

// Niet via import.meta.env: dan komt de waarde in de serverbundel.
const token = getSecret("SANITY_API_READ_TOKEN");

export async function loadQuery<QueryResponse>({
  query,
  params,
}: {
  query: string;
  params?: QueryParams;
}) {
  const visualEditingEnabled = isVisualEditing();

  if (visualEditingEnabled && !token) {
    throw new Error(
      "The `SANITY_API_READ_TOKEN` environment variable is required during Visual Editing.",
    );
  }

  const perspective = visualEditingEnabled ? "drafts" : "published";

  const { result, resultSourceMap } = await sanityClient.fetch<QueryResponse>(
    query,
    params ?? {},
    {
      filterResponse: false,
      perspective,
      resultSourceMap: visualEditingEnabled ? "withKeyArraySelector" : false,
      stega: visualEditingEnabled,
      ...(visualEditingEnabled ? { token } : {}),
    },
  );

  return {
    data: result,
    sourceMap: resultSourceMap,
    perspective,
  };
}