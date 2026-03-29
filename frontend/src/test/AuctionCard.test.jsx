import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

function AuctionCard({ item, description, startingPrice, highestBid, onBid, isOwner }) {
  return (
    <div>
      <h2>{item}</h2>
      <p>{description}</p>
      <span data-testid="highest-bid">{highestBid} XLM</span>
      {!isOwner && <button onClick={onBid}>Place Bid</button>}
      {isOwner && <span data-testid="owner-badge">Your Auction</span>}
    </div>
  )
}

describe('AuctionCard', () => {
  it('renders auction item name and description', () => {
    render(
      <AuctionCard item="Vintage Guitar" description="A 1962 Fender Stratocaster"
        startingPrice={10} highestBid={15} onBid={vi.fn()} isOwner={false} />
    )
    expect(screen.getByText('Vintage Guitar')).toBeInTheDocument()
    expect(screen.getByText('A 1962 Fender Stratocaster')).toBeInTheDocument()
  })

  it('shows Place Bid button when user is not the owner', () => {
    render(
      <AuctionCard item="Watch" description="Rolex" startingPrice={100}
        highestBid={110} onBid={vi.fn()} isOwner={false} />
    )
    expect(screen.getByRole('button', { name: /place bid/i })).toBeInTheDocument()
  })

  it('shows Your Auction badge when user is the owner', () => {
    render(
      <AuctionCard item="Watch" description="Rolex" startingPrice={100}
        highestBid={110} onBid={vi.fn()} isOwner={true} />
    )
    expect(screen.getByTestId('owner-badge')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /place bid/i })).not.toBeInTheDocument()
  })

  it('calls onBid when Place Bid is clicked', async () => {
    const mockBid = vi.fn()
    render(
      <AuctionCard item="Art" description="Oil painting" startingPrice={5}
        highestBid={8} onBid={mockBid} isOwner={false} />
    )
    await userEvent.click(screen.getByRole('button', { name: /place bid/i }))
    expect(mockBid).toHaveBeenCalledOnce()
  })
})
