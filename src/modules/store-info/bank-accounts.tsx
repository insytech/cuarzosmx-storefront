import { Text } from "@medusajs/ui"
import {
  accountRows,
  whatsappLink,
  type PaymentAccount,
} from "@lib/util/store-info"

/** Bank accounts for transfers, shared by the checkout and the order page. */
export default function BankAccounts({
  accounts,
  receiptsPhone,
}: {
  accounts: PaymentAccount[] | null
  receiptsPhone: string
}) {
  if (!accounts) {
    return (
      <p className="text-sm text-blue-700" data-testid="bank-accounts-unavailable">
        Escríbenos por WhatsApp al{" "}
        <a
          href={whatsappLink(receiptsPhone)}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold underline"
        >
          {receiptsPhone}
        </a>{" "}
        y te enviamos los datos de la cuenta.
      </p>
    )
  }
  return (
    <div data-testid="bank-accounts">
      {accounts.map((account, index) => (
        <div
          key={index}
          className={index ? "mt-3 pt-3 border-t border-blue-200" : undefined}
        >
          {account.title && (
            <Text className="text-sm font-semibold text-blue-800 mb-2">
              {account.title}
            </Text>
          )}
          <div className="space-y-2 text-sm text-blue-700">
            {accountRows(account).map(([label, value]) => (
              <p key={label}>
                <strong>{label}:</strong> {value}
              </p>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
