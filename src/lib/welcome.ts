// Kept out of pages/Welcome.tsx so the app shell can check it without loading the welcome page and its sim.
export const WELCOMED_KEY = 'study-welcomed'

/** True once this browser has shown the welcome page. Storage blocked (private mode) counts as seen, so `/` never loops. */
export function hasSeenWelcome() {
  try {
    return localStorage.getItem(WELCOMED_KEY) !== null
  } catch {
    return true
  }
}
