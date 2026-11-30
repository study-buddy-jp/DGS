// Display Kenyan-shilling prices with the matching USD amount.
// The rate is anchored to the requested example: KSh 500 / $3.85.
export const KES_PER_USD = 500 / 3.85

export function formatKes(value) {
  const kes = Number(value || 0)
  const usd = kes / KES_PER_USD
  return `KSh ${kes.toLocaleString('en-KE', { maximumFractionDigits: 2 })} / $${usd.toFixed(2)}`
}

export function formatPriceLabel(value) {
  return String(value || '').replace(/KES\s*([\d,]+(?:\.\d+)?)/gi, (_, amount) => {
    const kes = Number(amount.replace(/,/g, ''))
    return formatKes(kes)
  })
}
