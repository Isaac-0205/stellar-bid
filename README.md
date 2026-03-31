# StellarBid 🏆

A real-time decentralized auction platform built on the Stellar blockchain using Soroban smart contracts. Create auctions, place bids, and see live updates — all on-chain.

**Live Demo:** [stellar-f3ypl01x8-isaac-sam-alexs-projects.vercel.app](https://stellar-f3ypl01x8-isaac-sam-alexs-projects.vercel.app)
**Demo Video:** [Watch 1-minute walkthrough](https://drive.google.com/file/d/1hGcaYhHUfLyHTUjH5bkbUhaI2Q9rNLGb/view?usp=sharing)
**GitHub:** [github.com/Isaac-0205/stellar-bid](https://github.com/Isaac-0205/stellar-bid)
**Contract:** `CAIQKVMOUQ5AXHSALYQANT7D5JBMMQIWPYXY4MKQKBN665DPR2OFSUYM` on Stellar Testnet

---

## Features

- **Create auctions** — list any item with a starting price and duration
- **Place bids** — real-time validation ensures bids must beat the current highest
- **Live countdown** — per-card timers update every second, turn red under 5 minutes
- **Wallet integration** — supports Freighter, xBull, Lobstr via stellar-wallets-kit
- **Transaction progress** — step indicator walks through Build → Simulate → Sign → Submit → Confirmed
- **Skeleton loading** — instant perceived performance on first load, no flash on background polls
- **Smart caching** — stale-while-revalidate with 30s TTL, safe in private browsing

---

## Tech Stack

| Layer | Technology |
|---|---|
| Smart Contract | Rust, Soroban SDK v22 |
| Blockchain | Stellar Testnet |
| Frontend | React 18, Vite 8 |
| Wallet | @creit.tech/stellar-wallets-kit v2 |
| Stellar SDK | @stellar/stellar-sdk v13 |
| Testing | Vitest 4 + React Testing Library |
| Deployment | Vercel (Hobby — free) |

---

## Getting Started

```bash
git clone https://github.com/Isaac-0205/stellar-bid
cd stellar-bid/frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

You'll need the **Freighter** browser extension connected to **Stellar Testnet** with funded XLM from [Stellar Laboratory](https://laboratory.stellar.org/#account-creator?network=test).

---

## Running Tests

```bash
# From root directory
npm run test:run
```

### Test Output

```
 ✓ src/test/bidValidation.test.js (5 tests)
 ✓ src/test/useCountdown.test.js (3 tests)
 ✓ src/test/AuctionCard.test.jsx (4 tests)

 Test Files  3 passed (3)
      Tests  12 passed (12)
   Duration  1.84s
```

---

## Architecture

```
stellar-bid/
├── vercel.json                         # Vercel build config pointing to frontend/
├── package.json                        # Root — test scripts only
└── frontend/
    ├── vite.config.js                  # Conditional React aliases (test vs build)
    └── src/
        ├── components/
        │   ├── AuctionCard.jsx         # Bid UI + countdown + owner detection
        │   ├── BidModal.jsx            # Bid flow + TxProgress integration
        │   ├── SkeletonCard.jsx        # Shimmer placeholder during initial load
        │   └── TxProgress.jsx         # Build→Simulate→Sign→Submit→Confirmed
        ├── hooks/
        │   ├── useAuction.js          # Contract interactions + cache + polling
        │   └── useWallet.js           # Wallet connect/disconnect
        ├── utils/
        │   └── auctionCache.js        # Stale-while-revalidate, localStorage, TTL
        ├── stellar.js                 # callContract with onStep callback
        └── test/
            ├── setup.js
            ├── bidValidation.test.js
            ├── useCountdown.test.js
            └── AuctionCard.test.jsx
```

---

## Smart Contract

Deployed on Stellar Testnet at:
`CAIQKVMOUQ5AXHSALYQANT7D5JBMMQIWPYXY4MKQKBN665DPR2OFSUYM`

Exposes 4 functions:

| Function | Parameters | Description |
|---|---|---|
| `create_auction` | item, description, starting_price, duration | Creates a new on-chain auction |
| `place_bid` | auction_id, amount | Validates bid is higher than current highest and records it |
| `get_auction` | auction_id | Reads auction state — no signature required |
| `end_auction` | auction_id | Finalizes winner once timer expires |

Emits 3 on-chain events: `AuctionCreated`, `BidPlaced`, `AuctionEnded` — polled every 10 seconds to sync UI state.

XLM amounts are stored as stroops (1 XLM = 10,000,000 stroops) to match Soroban's i128 type system.

---

## Caching Strategy

Auction data is cached in `localStorage` with a 30-second TTL using a stale-while-revalidate pattern:

| Scenario | Behaviour |
|---|---|
| Cache fresh (< 30s old) | Render instantly, skip network call entirely |
| Cache stale (> 30s old) | Render stale data instantly, re-fetch silently in background |
| Cache empty | Show skeleton cards, fetch from chain, populate cache |
| After bid or create | Cache invalidated immediately, next fetch always hits chain |

Implementation details:
- All `localStorage` calls wrapped in `try/catch` — safe in private browsing mode
- `auctionsRef` mirrors state to avoid stale closures in memoised `useCallback`
- Skeleton only shown when `auctions.length === 0` — 10-second background polls are invisible to the user

---

## Transaction Flow

Every bid goes through a fully tracked lifecycle:

```
Build → Simulate → Sign → Submit → Confirmed
```

- **Yellow** — current active step
- **Green** — completed step
- **Red** — failed step (shows exactly where it broke)

Simulation runs before every submission to catch errors cheaply before hitting the network.

---

## Error Handling

Three distinct error types with toast notifications:

| Error | Cause |
|---|---|
| Wallet not found | No compatible wallet extension installed |
| User rejected | User declined the transaction in their wallet |
| Insufficient balance | Account doesn't have enough XLM |

---

## Commit History

```
feat: add test suite with 12 passing tests (bid validation, countdown, AuctionCard)
feat: add skeleton loading cards and tx step progress indicator
feat: add stale-while-revalidate auction cache with 30s TTL and post-bid invalidation
docs: add complete README with architecture, tests, caching strategy and setup guide
docs: add live Vercel deployment link to README
```

---

## Level Progression

| Level | Focus | Status |
|---|---|---|
| Level 1 | Wallet integration, send XLM, single HTML file | ✅ |
| Level 2 | Soroban smart contract, React frontend, full tx lifecycle | ✅ |
| Level 3 | Tests, caching, loading states, deployment, documentation | ✅ |

