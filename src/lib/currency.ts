export const EXCHANGE_RATE_USD_TO_KES = 130;

export function formatCurrency(
  amountInUsd: number,
  currency: 'USD' | 'KES' = 'USD'
) {
  if (currency === 'KES') {
    const amountInKes = amountInUsd * EXCHANGE_RATE_USD_TO_KES;
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
    }).format(amountInKes);
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amountInUsd);
}
