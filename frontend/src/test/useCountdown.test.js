import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useState, useEffect } from 'react'

function useCountdown(endTimestamp) {
  const [timeLeft, setTimeLeft] = useState(() => {
    const diff = endTimestamp - Date.now()
    return diff > 0 ? diff : 0
  })

  useEffect(() => {
    if (timeLeft <= 0) return
    const interval = setInterval(() => {
      setTimeLeft(() => {
        const diff = endTimestamp - Date.now()
        return diff > 0 ? diff : 0
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [endTimestamp])

  return timeLeft
}

describe('useCountdown', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('returns a positive time left for a future timestamp', () => {
    const future = Date.now() + 60_000
    const { result } = renderHook(() => useCountdown(future))
    expect(result.current).toBeGreaterThan(0)
  })

  it('returns 0 for a past timestamp', () => {
    const past = Date.now() - 10_000
    const { result } = renderHook(() => useCountdown(past))
    expect(result.current).toBe(0)
  })

  it('decrements over time', () => {
    const future = Date.now() + 10_000
    const { result } = renderHook(() => useCountdown(future))
    const initial = result.current
    act(() => { vi.advanceTimersByTime(3000) })
    expect(result.current).toBeLessThan(initial)
  })
})
