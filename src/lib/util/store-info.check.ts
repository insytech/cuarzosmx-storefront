import assert from "node:assert/strict"
import { execSync } from "node:child_process"
import {
  accountRows,
  FALLBACK_CONTACT,
  mapUrl,
  parsePaymentAccounts,
  parseStoreContact,
  whatsappLink,
} from "./store-info"

let passed = 0
const t = (name: string, fn: () => void) => {
  fn()
  passed++
  console.log("  ok -", name)
}

const account = {
  title: "",
  bank: "Banamex",
  holder: "",
  clabe: "002930701038297964",
  account: "70103829796",
  card: "",
}

t("contact comes from the backend, without the bank accounts", () => {
  const contact = { ...FALLBACK_CONTACT, email: "nuevo@test.local" }
  assert.deepEqual(
    parseStoreContact({ ...contact, accounts: [account] }),
    contact
  )
})

t("unreadable contact falls back; unreadable accounts are never invented", () => {
  for (const raw of [null, {}, { ...FALLBACK_CONTACT, phones: [] }]) {
    assert.deepEqual(parseStoreContact(raw), FALLBACK_CONTACT)
    assert.equal(parsePaymentAccounts(raw), null)
  }
  assert.equal(parsePaymentAccounts({ accounts: [] }), null)
  assert.deepEqual(parsePaymentAccounts({ accounts: [account] }), [account])
})

t("empty account fields are not shown", () => {
  assert.deepEqual(accountRows(account), [
    ["Banco", "Banamex"],
    ["CLABE", "002930701038297964"],
    ["Cuenta", "70103829796"],
  ])
})

t("links follow the number and the address", () => {
  assert.equal(whatsappLink("+52 492 127 7919"), "https://wa.me/524921277919")
  assert.match(mapUrl(FALLBACK_CONTACT.shop.address), /maps\/embed\?pb=/)
  assert.equal(
    mapUrl("Calle 1\nCentro"),
    "https://www.google.com/maps?q=Calle%201%2C%20Centro&output=embed"
  )
})

t("no screen keeps its own copy of the contact or bank data", () => {
  const found = execSync(
    'grep -rlE "52492[0-9]{7}|492 [0-9]{3} [0-9]{4}|mineralzac|002930701038297964|4189 1400" src --include=*.ts --include=*.tsx || true',
    { encoding: "utf8" }
  )
    .trim()
    .split("\n")
    .sort()
  assert.deepEqual(found, [
    "src/lib/util/store-info.check.ts",
    "src/lib/util/store-info.ts",
  ])
})

console.log(`${passed} passed`)
