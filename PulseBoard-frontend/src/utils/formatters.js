// src/utils/formatters.js

export const fmtPrice = n =>
  new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n)

// Export it as fmtCompact
export const fmtCompact = n =>
  new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',
    notation:'compact',maximumFractionDigits:1}).format(n)

// ALSO export it as fmtUSD to satisfy WhaleCard.jsx and CryptoDetail.jsx
export const fmtUSD = fmtCompact; 

export const fmtTime  = iso =>
  new Date(iso).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})

// ADD THIS: Formatter for dates (used in Analytics trends)
export const fmtDate = iso => 
  new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric' })

export const timeAgo  = iso => {
  const s = (Date.now() - new Date(iso)) / 1000
  if (s < 60)   return `${Math.floor(s)}s ago`
  if (s < 3600) return `${Math.floor(s/60)}m ago`
  return `${Math.floor(s/3600)}h ago`
}