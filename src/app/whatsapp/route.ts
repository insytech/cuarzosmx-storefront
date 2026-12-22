import { getStoreContact } from "@lib/data/store-info"
import { whatsappLink } from "@lib/util/store-info"
import { NextRequest, NextResponse } from "next/server"

/**
 * Short link used in emails (our own domain helps deliverability). Goes to the main
 * WhatsApp, or with `?para=comprobantes` to the one for payment receipts.
 */
export async function GET(request: NextRequest) {
  const contact = await getStoreContact()
  const phone =
    request.nextUrl.searchParams.get("para") === "comprobantes"
      ? contact.receipts_phone
      : contact.phones[0].number
  // 307: the number may change, so browsers must not remember it.
  return NextResponse.redirect(whatsappLink(phone), 307)
}
