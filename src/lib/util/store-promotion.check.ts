import assert from "node:assert/strict"
import {
  getCartNote,
  getCartReachedMessage,
  getCartTitle,
  getCustomReachedMessage,
  getEligibleSubtotal,
  getShippingFaqNote,
  parseStorePromotionState,
  promotionGivesFreeShipping,
} from "./store-promotion"

let passed = 0
const t = (name: string, fn: () => void) => {
  fn()
  passed++
  console.log("  ok -", name)
}

const state = (over: Record<string, unknown> = {}) =>
  parseStorePromotionState({
    bulk: { enabled: true, applies: false, threshold: 12, percentage: 20 },
    promotion: {
      id: "spromo_1",
      name: "Diciembre",
      starts_at: "2026-12-03T06:00:00.000Z",
      ends_at: "2027-12-03T05:59:59.000Z",
      tiers: [{ min_amount: 1500, percentage: null, free_shipping: true }],
      ...over,
    },
  })
const promo = (over: Record<string, unknown> = {}) => {
  const { promotion } = state(over)
  assert.ok(promotion)
  return promotion
}

t("without own texts (or an older backend) the cart keeps the automatic copy", () => {
  const p = promo()
  assert.equal(p.count_non_discountable, true)
  assert.equal(getCartTitle(p), "Diciembre: envío gratis desde $1,500")
  assert.equal(
    getCartReachedMessage(p),
    "Tu envío es gratis con Diciembre, en cualquier opción de envío."
  )
  assert.equal(
    getCartNote(p),
    "El monto para envío gratis se calcula sobre el subtotal de productos, sin envío. Aplica en cualquier opción de envío."
  )
})

t("own texts are shown exactly as written, with nothing added", () => {
  const p = promo({
    cart_title: "¡Aprovecha!",
    cart_reached_message: "El envío va por nuestra cuenta",
    cart_note: "No aplica para cuarzos por kilo",
  })
  assert.equal(getCartTitle(p), "¡Aprovecha!")
  assert.equal(getCartReachedMessage(p), "El envío va por nuestra cuenta")
  assert.equal(getCartNote(p), "No aplica para cuarzos por kilo")
})

t("automatic notes of percentage promotions do not change", () => {
  const pct = { min_amount: 1500, percentage: 20, free_shipping: false }
  assert.equal(
    getCartNote(promo({ tiers: [pct] })),
    "El descuento se calcula sobre el subtotal de productos, sin envío. Solo aplica el rango más alto que alcances."
  )
  assert.equal(
    getCartNote(promo({ tiers: [{ ...pct, free_shipping: true }] })),
    "La promoción se calcula sobre el subtotal de productos, sin envío. Al llegar a un monto mayor conservas lo que ya tenías: el descuento más alto alcanzado y el envío gratis."
  )
})

const items = [
  { unit_price: 80, quantity: 18, product: { discountable: true } },
  { unit_price: 600, quantity: 1, product: { discountable: false } },
]

t("by-kilo products add to the amount only when the promotion counts them", () => {
  assert.equal(getEligibleSubtotal(items, promo()), 2040)
  assert.equal(promotionGivesFreeShipping(promo(), items), true)
  const out = promo({ count_non_discountable: false })
  assert.equal(getEligibleSubtotal(items, out), 1440)
  assert.equal(promotionGivesFreeShipping(out, items), false)
  const reached = [{ ...items[0], unit_price: 1500, quantity: 1 }, items[1]]
  assert.equal(getEligibleSubtotal(reached, out), 1500)
  assert.equal(promotionGivesFreeShipping(out, reached), true)
})

t("the automatic texts say by-kilo products do not count when they are left out", () => {
  const out = { count_non_discountable: false }
  assert.ok(getCartNote(promo(out)).endsWith(" Los productos por kilo no cuentan para el monto."))
  assert.ok(getShippingFaqNote(state(out))?.includes("(subtotal de productos, sin contar los de por kilo)"))
  assert.ok(getShippingFaqNote(state())?.includes("(subtotal de productos)"))
})

t("the own reached message shows only with free shipping, percentage tiers included", () => {
  const p = promo({ cart_reached_message: "Listo\nEnvío gratis" })
  assert.equal(getCustomReachedMessage(p, { free_shipping: true }), "Listo\nEnvío gratis")
  assert.equal(getCustomReachedMessage(p, { free_shipping: false }), null)
  assert.equal(getCustomReachedMessage(p, null), null)
  assert.equal(getCustomReachedMessage(promo(), { free_shipping: true }), null)
})

console.log(`${passed} passed`)
