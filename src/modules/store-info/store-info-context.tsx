"use client"

import { createContext, useContext } from "react"
import {
  FALLBACK_CONTACT,
  whatsappLink,
  type PaymentAccount,
  type StoreContact,
} from "@lib/util/store-info"

const ContactContext = createContext<StoreContact>(FALLBACK_CONTACT)
const AccountsContext = createContext<PaymentAccount[] | null>(null)

/** `accounts` is only passed in the checkout, so other pages do not carry them. */
export function StoreInfoProvider({
  contact,
  accounts = null,
  children,
}: {
  contact: StoreContact
  accounts?: PaymentAccount[] | null
  children: React.ReactNode
}) {
  return (
    <ContactContext.Provider value={contact}>
      <AccountsContext.Provider value={accounts}>
        {children}
      </AccountsContext.Provider>
    </ContactContext.Provider>
  )
}

export function useStoreContact() {
  const contact = useContext(ContactContext)
  const mainPhone = contact.phones[0].number
  return { ...contact, mainPhone, mainWhatsapp: whatsappLink(mainPhone) }
}

export const usePaymentAccounts = () => useContext(AccountsContext)
