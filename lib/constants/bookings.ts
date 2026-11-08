export const CANCEL_CUTOFF_MIN = 120 // customers can cancel online until 2 hours before the start

// "2 hours", "1 hour" or "90 minutes", for use in sentences
export function cancelNotice() {
  const hours = CANCEL_CUTOFF_MIN / 60
  if (Number.isInteger(hours)) return `${hours} hour${hours === 1 ? "" : "s"}`
  return `${CANCEL_CUTOFF_MIN} minutes`
}