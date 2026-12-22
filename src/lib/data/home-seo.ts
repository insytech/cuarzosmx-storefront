import "server-only"

import { cache } from "react"
import { EMPTY_HOME_SEO, parseHomeSeo, type HomeSeo } from "@lib/util/home-seo"

const BACKEND_URL =
  process.env.MEDUSA_BACKEND_URL ||
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  "http://localhost:9000"

/** Cleared by `/api/revalidate` with `{ home: true }`. */
export const HOME_SEO_CACHE_TAG = "home-seo"
/** Fallback when the admin could not reach `/api/revalidate`. */
const REVALIDATE_SECONDS = 3600
const TIMEOUT_MS = 3000

/** Never throws: without the endpoint the home shows its default content. */
export const getHomeSeo = cache(async (): Promise<HomeSeo> => {
  try {
    const response = await fetch(`${BACKEND_URL}/store/home-seo`, {
      headers: {
        "x-publishable-api-key":
          process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || "",
      },
      next: { revalidate: REVALIDATE_SECONDS, tags: [HOME_SEO_CACHE_TAG] },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) return EMPTY_HOME_SEO
    return parseHomeSeo((await response.json())?.home_seo)
  } catch (error) {
    console.error("[home-seo] fetch failed:", error)
    return EMPTY_HOME_SEO
  }
})
