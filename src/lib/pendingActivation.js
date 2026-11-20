// Remembers, on this browser only, the email of an account that was just created and is not activated yet.
// The sign-in page uses it to decide when to offer "Resend activation email": only after a sign-up
// (or after a sign-in attempt that the server refused because the account is not activated).
const KEY = 'wheelsync-pending-activation'

export function getPendingActivation() {
  try { return localStorage.getItem(KEY) || '' } catch { return '' }
}

export function setPendingActivation(email) {
  try { localStorage.setItem(KEY, email.trim().toLowerCase()) } catch { /* storage unavailable: link shows after a refused sign-in instead */ }
}

export function clearPendingActivation() {
  try { localStorage.removeItem(KEY) } catch { /* nothing stored */ }
}

// The API answers 403 "Please activate your account before signing in: ..." for an account that is not activated.
export function isNotActivatedError(message) {
  return /activate your account/i.test(message || '')
}
