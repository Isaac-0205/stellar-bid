import { describe, it, expect } from 'vitest'

// Pure helper — extract this from useAuction or replicate here
function isValidBid(newBid, currentHighest, minIncrement = 0) {
  const bid = parseFloat(newBid)
  const current = parseFloat(currentHighest)
  if (isNaN(bid) || bid <= 0) return { valid: false, reason: 'Bid must be a positive number' }
  if (bid <= current) return { valid: false, reason: `Bid must be higher than current highest: ${current} XLM` }
  if (bid < current + minIncrement) return { valid: false, reason: `Minimum increment is ${minIncrement} XLM` }
  return { valid: true, reason: null }
}

describe('Bid Validation', () => {
  it('rejects a bid lower than current highest', () => {
    const result = isValidBid('5', '10')
    expect(result.valid).toBe(false)
    expect(result.reason).toContain('higher than current highest')
  })

  it('rejects a zero or negative bid', () => {
    expect(isValidBid('0', '10').valid).toBe(false)
    expect(isValidBid('-5', '10').valid).toBe(false)
  })

  it('rejects a non-numeric bid', () => {
    expect(isValidBid('abc', '10').valid).toBe(false)
  })

  it('accepts a valid bid above current highest', () => {
    const result = isValidBid('15', '10')
    expect(result.valid).toBe(true)
    expect(result.reason).toBeNull()
  })

  it('rejects a bid equal to current highest', () => {
    expect(isValidBid('10', '10').valid).toBe(false)
  })
})