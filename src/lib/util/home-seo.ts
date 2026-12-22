import sanitize from "sanitize-html"

/**
 * SEO content of the home page, edited in the admin ("SEO del Inicio"). Contract:
 * GET /store/home-seo. Keys of `image_alts` and `texts` are defined by the backend
 * (`src/lib/home-seo.ts`). An empty field always means "what the home shows today".
 */
export interface HomeSeo {
  h1: string | null
  meta_title: string | null
  meta_description: string | null
  image_alts: Record<string, string>
  /** Inline HTML; render it only through `homeTextHtml`. */
  texts: Record<string, string>
}

export const EMPTY_HOME_SEO: HomeSeo = {
  h1: null,
  meta_title: null,
  meta_description: null,
  image_alts: {},
  texts: {},
}

const text = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value.trim() : null

const textMap = (value: unknown): Record<string, string> => {
  const out: Record<string, string> = {}
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return out
  }
  for (const [key, raw] of Object.entries(value)) {
    const clean = text(raw)
    if (clean) out[key] = clean
  }
  return out
}

export function parseHomeSeo(raw: unknown): HomeSeo {
  if (typeof raw !== "object" || raw === null) return EMPTY_HOME_SEO
  const value = raw as Record<string, unknown>
  return {
    h1: text(value.h1),
    meta_title: text(value.meta_title),
    meta_description: text(value.meta_description),
    image_alts: textMap(value.image_alts),
    texts: textMap(value.texts),
  }
}

/**
 * Safe inline HTML of a home paragraph: links and bold only. Internal paths get the
 * country prefix so links go straight to the page, without a redirect.
 */
export function homeTextHtml(html: string, countryCode: string): string {
  return sanitize(html, {
    allowedTags: ["a", "strong", "b"],
    allowedAttributes: { a: ["href"] },
    allowedSchemes: ["http", "https"],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, { href = "" }) => {
        const internal = /^\/(?!\/)/.test(href)
        const first = href.split(/[/?#]/)[1]?.toLowerCase()
        const attribs: sanitize.Attributes = {}
        if (href) {
          attribs.href =
            internal && first !== countryCode ? `/${countryCode}${href}` : href
        }
        return { tagName, attribs }
      },
    },
  }).trim()
}
