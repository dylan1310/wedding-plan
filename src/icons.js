// Interface icons for vendor categories (Lucide, same set as the rest of the app).
// Keys match EXPLORE_CATS in data.js; the emoji kept there are data only and are no longer rendered.
import { LayoutGrid, Landmark, Camera, Sparkles, Paintbrush, Scissors, Shirt, Gem, Gift, Store, Flower2, Diamond, CircleDot, ClipboardCheck } from 'lucide-react'

export const CAT_ICON = {
  all: LayoutGrid, venue: Landmark, studio: Camera, dress: Sparkles, makeup: Paintbrush, aodai: Scissors, vest: Shirt,
  flower: Flower2, propose: Diamond, ring: CircleDot, jewelry: Gem, tray: Gift, planner: ClipboardCheck,
}
export const catIcon = (k) => CAT_ICON[k] || Store
