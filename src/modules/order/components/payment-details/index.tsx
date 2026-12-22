import { Container, Heading, Text } from "@medusajs/ui"

import {
  isStripe,
  isManual,
  isMercadoPago,
  paymentInfoMap,
} from "@lib/constants"
import { getPaymentAccounts, getStoreContact } from "@lib/data/store-info"
import BankAccounts from "@modules/store-info/bank-accounts"
import Divider from "@modules/common/components/divider"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type PaymentDetailsProps = {
  order: HttpTypes.StoreOrder
}

const PaymentDetails = async ({ order }: PaymentDetailsProps) => {
  const payment = order.payment_collections?.[0].payments?.[0]
  const [contact, accounts] = await Promise.all([
    getStoreContact(),
    payment && isManual(payment.provider_id) ? getPaymentAccounts() : null,
  ])

  // Los dos flujos de Mercado Pago comparten `provider_id`
  // (`pp_mercadopago_mercadopago`): el formulario de tarjeta del sitio y el
  // redirect de Checkout Pro / Mercado Credito. En el checkout la etiqueta "Pago
  // con tarjeta" es correcta porque distingue esa opcion de la de cuotas, pero en
  // el recibo solo tenemos el provider, asi que afirmar "tarjeta" es falso para
  // quien pago con dinero en cuenta, cuotas o efectivo. El correo de confirmacion
  // ya dice "Mercado Pago"; esto lo alinea.
  const metodoDePago =
    payment && isMercadoPago(payment.provider_id)
      ? "Mercado Pago"
      : payment
        ? paymentInfoMap[payment.provider_id]?.title
        : undefined

  return (
    <div>
      <Heading level="h2" className="flex flex-row text-3xl-regular my-6 text-gray-800">
        Pago
      </Heading>
      <div>
        {payment && (
          <>
            <div className="flex items-start gap-x-1 w-full">
              <div className="flex flex-col w-1/3">
                <Text className="txt-medium-plus text-gray-800 mb-1 font-semibold">
                  Método de pago
                </Text>
                <Text
                  className="txt-medium text-gray-600"
                  data-testid="payment-method"
                >
                  {metodoDePago}
                </Text>
              </div>
              <div className="flex flex-col w-2/3">
                <Text className="txt-medium-plus text-gray-800 mb-1 font-semibold">
                  Detalles del pago
                </Text>
                <div className="flex gap-2 txt-medium text-gray-600 items-center">
                  <Container className="flex items-center h-7 w-fit p-2 bg-ui-button-neutral-hover">
                    {paymentInfoMap[payment.provider_id].icon}
                  </Container>
                  <Text data-testid="payment-amount">
                    {isManual(payment.provider_id) ? (
                      <span className="text-orange-600 font-medium">Transferencia pendiente</span>
                    ) : isStripe(payment.provider_id) && payment.data?.card_last4 ? (
                      `**** **** **** ${payment.data.card_last4}`
                    ) : (
                      `${convertToLocale({
                        amount: payment.amount,
                        currency_code: order.currency_code,
                      })} pagado el ${new Date(
                        payment.created_at ?? ""
                      ).toLocaleDateString('es-MX')}`
                    )}
                  </Text>
                </div>
              </div>
            </div>

            {isManual(payment.provider_id) && (
              <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <Text className="text-sm font-semibold text-blue-800 mb-2">
                  Información para realizar la transferencia
                </Text>
                <BankAccounts accounts={accounts} receiptsPhone={contact.receipts_phone} />
                <Text className="text-xs text-blue-600 mt-3">
                  Una vez realizada la transferencia, envía tu comprobante con el número de pedido.
                </Text>
              </div>
            )}
          </>
        )}
      </div>

      <Divider className="mt-8" />
    </div >
  )
}

export default PaymentDetails
