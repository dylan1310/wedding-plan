// Native-only polish for iOS (Capacitor). Every call is a no-op on the web and never throws.
import { isNative } from './share.js'

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Status bar: dark text on the light app background (Style.Light = "dark text for light backgrounds").
export async function initStatusBar() {
  if (!isNative()) return
  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar')
    await StatusBar.setStyle({ style: Style.Light })
  } catch { /* plugin missing or not iOS: keep the system default */ }
}

// Restrained haptics: one light tap for a completed toggle (task done, RSVP confirmed).
// Skipped on the web and when the user asked the system to reduce motion.
export async function tapLight() {
  if (!isNative() || reducedMotion()) return
  try {
    const { Haptics, ImpactStyle } = await import('@capacitor/haptics')
    await Haptics.impact({ style: ImpactStyle.Light })
  } catch { /* ignore */ }
}
