import assert from "node:assert/strict"
import { withPrice } from "./shipping-options"

let passed = 0
const t = (name: string, fn: () => void) => {
  fn()
  passed++
  console.log("  ok -", name)
}
const ids = (options: { id: string }[]) => options.map((o) => o.id)

t("a fixed option without a price is not offered: the backend rejects it", () => {
  assert.deepEqual(
    ids(
      withPrice([
        { id: "sin-precio", price_type: "flat" },
        { id: "nulo", price_type: "flat", amount: null },
        { id: "150", price_type: "flat", amount: 150 },
      ])
    ),
    ["150"]
  )
})

t("a free option (0) is still offered", () => {
  assert.deepEqual(ids(withPrice([{ id: "gratis", price_type: "flat", amount: 0 }])), ["gratis"])
})

t("a calculated option is kept: its price is quoted later", () => {
  assert.deepEqual(ids(withPrice([{ id: "cotizada", price_type: "calculated" }])), ["cotizada"])
})

console.log(`${passed} passed`)
