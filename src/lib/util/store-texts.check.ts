import assert from "node:assert/strict"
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

console.log(`${passed} passed`)
