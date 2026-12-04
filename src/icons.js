// Interface icons for vendor categories (Lucide, same set as the rest of the app).
// Keys match EXPLORE_CATS in data.js; the emoji kept there are data only and are no longer rendered.
import { LayoutGrid, Landmark, Camera, Sparkles, Paintbrush, Scissors, Shirt, Gem, Plane, Sofa, Coffee, Gift, Flame, Car, Mic, Store } from 'lucide-react'

export const CAT_ICON = {
  all: LayoutGrid, venue: Landmark, studio: Camera, dress: Sparkles, makeup: Paintbrush, aodai: Scissors, vest: Shirt,
  jewelry: Gem, honeymoon: Plane, home: Sofa, meet: Coffee, tray: Gift, lantern: Flame, car: Car, mc: Mic,
}
export const catIcon = (k) => CAT_ICON[k] || Store
