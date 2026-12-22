import "server-only"

import { cache } from "react"
import {
  parsePaymentAccounts,
  parseStoreContact,
  type PaymentAccount,
  type StoreContact,
} from "@lib/util/store-info"

const BACKEND_URL =
  process.env.MEDUSA_BACKEND_URL ||
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  "http://localhost:9000"

/** Cleared by `/api/revalidate` with `{ store_info: true }`. */
export const STORE_INFO_CACHE_TAG = "store-info"
/** Fallback when the admin could not reach `/api/revalidate`. */
const REVALIDATE_SECONDS = 3600
const TIMEOUT_MS = 3000

const fetchStoreInfo = async (init: RequestInit): Promise<unknown> => {
  try {
    const response = await fetch(`${BACKEND_URL}/store/store-info`, {
      headers: {
        "x-publishable-api-key":
          process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || "",
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      ...init,
    })
    return response.ok ? (await response.json())?.store_info : null
  } catch (error) {
    console.error("[store-info] fetch failed:", error)
    return null
  }
}

/** Never throws: without the endpoint the store shows its original contact details. */
export const getStoreContact = cache(
  async (): Promise<StoreContact> =>
    parseStoreContact(
      await fetchStoreInfo({
        next: { revalidate: REVALIDATE_SECONDS, tags: [STORE_INFO_CACHE_TAG] },
      })
    )
)

/** Not cached: customers send money to these accounts. `null` when unreadable. */
export const getPaymentAccounts = cache(
  async (): Promise<PaymentAccount[] | null> =>
    parsePaymentAccounts(await fetchStoreInfo({ cache: "no-store" }))
)
