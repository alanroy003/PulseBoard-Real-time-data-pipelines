// src/utils/chartHelpers.js
import { fmtTime } from './formatters'
export function toPriceDataset(prices) {
  const rev = [...prices].reverse()
  return {
    labels: rev.map(p => fmtTime(p.fetched_at)),
    data:   rev.map(p => parseFloat(p.price_usd)),
  }
}