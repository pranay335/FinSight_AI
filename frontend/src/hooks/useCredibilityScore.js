const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

export function useCredibilityScore({
  sourceAuthority = 0,
  sentiment = 0,
  crossVerification = 0,
} = {}) {
  const total = clamp(sourceAuthority + sentiment + crossVerification, 0, 100)
  const label = total >= 75 ? 'Verified' : total >= 40 ? 'Unverified' : 'Suspicious'

  return {
    score: total,
    label,
    breakdown: { sourceAuthority, sentiment, crossVerification },
  }
}
