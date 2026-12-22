import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { BULK_FAQ_PARAGRAPHS } from "./store-promotion"

let passed = 0
const t = (name: string, fn: () => void) => {
  fn()
  passed++
  console.log("  ok -", name)
}

t("the bulk FAQ is the store's exact text", () => {
  assert.deepEqual(BULK_FAQ_PARAGRAPHS, [
    "Por mayoreo manejamos un descuento de 20% a partir de 12 piezas.",
    "Pueden ser del mismo producto o productos diferentes.",
    "Salvo algunas piezas seleccionadas.",
    "El descuento solo es válido para pedidos por WhatsApp y no aplica envío gratis.",
  ])
})

t("the bank details show CLABE and account, not the cancelled Banamex card", () => {
  for (const file of [
    "src/modules/checkout/components/payment-container/index.tsx",
    "src/modules/order/components/payment-details/index.tsx",
  ]) {
    const source = readFileSync(file, "utf8")
    assert.ok(!source.includes("5206 9877 3441 6596"), file)
    assert.ok(source.includes("002930701038297964"), file)
    assert.ok(source.includes("70103829796</p>"), file)
    assert.ok(source.includes("4189 1400 9976 5082"), file)
  }
})

console.log(`${passed} passed`)
