import { retrieveActiveCart } from "@lib/data/cart"
import CartDropdown from "../cart-dropdown"

export default async function CartButton() {
  const cart = await retrieveActiveCart().catch(() => null)

  return <CartDropdown cart={cart} />
}
