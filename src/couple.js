// Couple identity: single source for names shown in the UI (plain JS so unit tests can import it).
// Neutral by design: no groom/bride, no family side, no gender inferred from the names (decision D-1).

export const COUPLE = Object.freeze({
  a: 'Trung Hiếu',
  b: 'Xuân Trúc',
  full: 'Trung Hiếu & Xuân Trúc',
  short: 'Hiếu & Trúc',
  shortA: 'Hiếu',
  shortB: 'Trúc',
  address: 'hai bạn', // default form of address in copy; never "anh chị"
})

// Name used on documents and headings: the user's saved display name wins, otherwise the couple.
export const displayName = (savedName) => (typeof savedName === 'string' && savedName.trim()) || COUPLE.full

// Two names for invitations: split the saved display name ("Minh & Lan", "Minh và Lan"),
// fall back to name + partnerName, then to the couple. Never guesses which name is whose role.
export function coupleNames(savedName, partnerName) {
  const n = typeof savedName === 'string' ? savedName.trim() : ''
  const p = typeof partnerName === 'string' ? partnerName.trim() : ''
  if (!n) return [COUPLE.a, COUPLE.b]
  const parts = n.split(/\s*&\s*|\s+và\s+/i).map((x) => x.trim()).filter(Boolean)
  if (parts.length === 2) return parts
  return [n, p]
}
