type PricedOption = { id: string; price_type?: string; amount?: number | null }

/**
 * Options the shopper can really choose. A fixed option whose price was left empty in the
 * admin (free is 0, not empty) comes without `amount`, and the backend rejects it when chosen.
 */
export const withPrice = <T extends PricedOption>(options: T[]): T[] =>
  options.filter(
    (option) => option.price_type === "calculated" || Number.isFinite(option.amount)
  )
