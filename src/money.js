// Money inputs: keep only digits (no leading zeros, max 15) and show them grouped as 300.000.000.
export const digitsOf = (v) => String(v ?? '').replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 15)
export const groupDigits = (v) => { const d = digitsOf(v); return d && +d ? d.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '' }
