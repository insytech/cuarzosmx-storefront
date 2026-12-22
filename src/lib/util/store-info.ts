/**
 * Contact details and bank accounts edited in the admin ("Datos de la tienda"), from
 * GET /store/store-info. The backend (`src/lib/store-info.ts`) validates them.
 */

export interface StoreContact {
  /** The first one is the main WhatsApp of the whole store. */
  phones: { label: string; number: string }[]
  email: string
  receipts_phone: string
  hours: { days: string; time: string }[]
  shop: { name: string; address: string; phone: string; hours: string }
}

export interface PaymentAccount {
  title: string
  bank: string
  holder: string
  clabe: string
  account: string
  card: string
}

/** Shown only when the backend cannot be read. Accounts have no fallback on purpose. */
export const FALLBACK_CONTACT: StoreContact = {
  phones: [
    { label: "MX", number: "+52 492 127 7919" },
    { label: "MX", number: "+52 492 105 4682" },
    { label: "MX", number: "+52 492 246 6698" },
    { label: "MX", number: "+52 492 129 4044" },
  ],
  email: "mineralzac@hotmail.com",
  receipts_phone: "+52 492 127 7919",
  hours: [
    { days: "Lunes - Sábado", time: "10:00 AM - 6:00 PM" },
    { days: "Domingo", time: "10:00 AM - 3:00 PM" },
  ],
  shop: {
    name: "Tienda Zacatecas",
    address:
      "Calle Genaro Codina 764\nCol. Centro\nZacatecas, Zacatecas. CP 98000",
    phone: "+52 492 246 6698",
    hours: "Lunes a sábado 10:00 AM - 6:00 PM / Domingo 10:00 AM - 3:00 PM",
  },
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const hasText = (value: unknown, keys: string[]): boolean =>
  isRecord(value) &&
  keys.every((key) => typeof value[key] === "string" && value[key] !== "")

/** An incomplete answer counts as unreadable: contact falls back as a whole. */
export const parseStoreContact = (raw: unknown): StoreContact => {
  if (
    !hasText(raw, ["email", "receipts_phone"]) ||
    !isRecord(raw) ||
    !hasText(raw.shop, ["name", "address", "phone", "hours"]) ||
    !Array.isArray(raw.phones) ||
    raw.phones.length === 0 ||
    !raw.phones.every((p) => hasText(p, ["label", "number"])) ||
    !Array.isArray(raw.hours) ||
    !raw.hours.every((h) => hasText(h, ["days", "time"]))
  ) {
    return FALLBACK_CONTACT
  }
  // Only contact fields: this object travels to the browser on every page.
  const { phones, email, receipts_phone, hours, shop } =
    raw as unknown as StoreContact
  return { phones, email, receipts_phone, hours, shop }
}

/** `null` when unreadable: a cancelled account must never be shown. */
export const parsePaymentAccounts = (raw: unknown): PaymentAccount[] | null => {
  const accounts = isRecord(raw) ? raw.accounts : null
  if (!Array.isArray(accounts) || accounts.length === 0) return null
  return accounts.every((a) => hasText(a, ["bank"]))
    ? (accounts as PaymentAccount[])
    : null
}

/** Visible rows of an account, in the usual order. Empty fields are left out. */
export const accountRows = (account: PaymentAccount): [string, string][] =>
  (
    [
      ["Banco", account.bank],
      ["Nombre", account.holder],
      ["CLABE", account.clabe],
      ["Cuenta", account.account],
      ["Número de Tarjeta", account.card],
    ] as [string, string][]
  ).filter(([, value]) => value)

export const whatsappLink = (phone: string, text?: string): string =>
  `https://wa.me/${phone.replace(/\D/g, "")}` +
  (text ? `?text=${encodeURIComponent(text)}` : "")

export const hoursText = (hours: StoreContact["hours"]): string =>
  hours.map((h) => `${h.days} ${h.time}`).join(", ")

const DEFAULT_MAP_URL = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3677.8892089837584!2d-102.57259742474747!3d22.77296987938085!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x86824e4e3c16dda9%3A0x8c49f55d6c7b5a2c!2sGenaro%20Codina%20764%2C%20Centro%2C%2098000%20Zacatecas%2C%20Zac.%2C%20Mexico!5e0!3m2!1sen!2sus!4v1702152000000!5m2!1sen!2sus"

/** The original map pin while the address is the original one; otherwise a search. */
export const mapUrl = (address: string): string =>
  address === FALLBACK_CONTACT.shop.address
    ? DEFAULT_MAP_URL
    : `https://www.google.com/maps?q=${encodeURIComponent(
        address.replace(/\n/g, ", ")
      )}&output=embed`
