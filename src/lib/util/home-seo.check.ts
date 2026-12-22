import assert from "node:assert/strict"
import { EMPTY_HOME_SEO, homeTextHtml, parseHomeSeo } from "./home-seo"

let passed = 0
const t = (name: string, fn: () => void) => {
  fn()
  passed++
  console.log("  ok -", name)
}

t("anything missing or malformed keeps today's home", () => {
  for (const raw of [undefined, null, "x", {}, { h1: 3, image_alts: [], texts: "a" }]) {
    assert.deepEqual(parseHomeSeo(raw), EMPTY_HOME_SEO)
  }
})

t("keeps the filled fields and drops blank ones", () => {
  assert.deepEqual(
    parseHomeSeo({
      h1: " Cuarzos ",
      meta_title: " ",
      image_alts: { hero_main: "Cuarzo rosa", lifestyle: "", x: 1 },
      texts: { editorial_1: "Hola" },
    }),
    {
      h1: "Cuarzos",
      meta_title: null,
      meta_description: null,
      image_alts: { hero_main: "Cuarzo rosa" },
      texts: { editorial_1: "Hola" },
    }
  )
})

t("links are followable and internal paths get the country", () => {
  assert.equal(
    homeTextHtml('Ver <a href="/store" target="_blank" rel="nofollow" class="x">tienda</a>', "mx"),
    'Ver <a href="/mx/store">tienda</a>'
  )
  assert.equal(homeTextHtml('<a href="/mx/store">a</a>', "mx"), '<a href="/mx/store">a</a>')
  assert.equal(homeTextHtml('<a href="/mx">a</a>', "mx"), '<a href="/mx">a</a>')
  assert.equal(homeTextHtml('<a href="/mxico">a</a>', "mx"), '<a href="/mx/mxico">a</a>')
  assert.equal(
    homeTextHtml('<a href="https://www.cuarzos.mx/mx/blog">b</a>', "mx"),
    '<a href="https://www.cuarzos.mx/mx/blog">b</a>'
  )
})

t("only links and bold survive", () => {
  assert.equal(
    homeTextHtml('<p><strong>a</strong><script>x()</script><img src="/x" onerror="y"><b style="x">c</b></p>', "mx"),
    "<strong>a</strong><b>c</b>"
  )
  for (const href of ["javascript:alert(1)", "//evil.test", "data:text/html,x"]) {
    assert.equal(homeTextHtml(`<a href="${href}">z</a>`, "mx"), "<a>z</a>")
  }
})

console.log(`${passed} passed`)
