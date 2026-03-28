#![no_std]
use soroban_sdk::{
    contract, contractimpl, contracttype, symbol_short,
    Address, Env, String, Symbol, Vec,
};

// ─── Data Types ───────────────────────────────────────────────

#[contracttype]
#[derive(Clone)]
pub struct Auction {
    pub id: u64,
    pub seller: Address,
    pub item_name: String,
    pub item_desc: String,
    pub highest_bid: i128,
    pub highest_bidder: Address,
    pub end_time: u64,
    pub ended: bool,
}

#[contracttype]
pub enum DataKey {
    Auction(u64),
    AuctionCount,
}

// ─── Events ───────────────────────────────────────────────────

const AUCTION_CREATED: Symbol = symbol_short!("AC");
const BID_PLACED: Symbol     = symbol_short!("BP");
const AUCTION_ENDED: Symbol  = symbol_short!("AE");

// ─── Contract ─────────────────────────────────────────────────

#[contract]
pub struct AuctionContract;

#[contractimpl]
impl AuctionContract {

    /// Create a new auction
    pub fn create_auction(
        env: Env,
        seller: Address,
        item_name: String,
        item_desc: String,
        starting_price: i128,
        duration_secs: u64,
    ) -> u64 {
        seller.require_auth();

        let count: u64 = env
            .storage()
            .instance()
            .get(&DataKey::AuctionCount)
            .unwrap_or(0);

        let id = count + 1;
        let end_time = env.ledger().timestamp() + duration_secs;

        // seller is also initial "highest bidder" as placeholder
        let auction = Auction {
            id,
            seller: seller.clone(),
            item_name: item_name.clone(),
            item_desc,
            highest_bid: starting_price,
            highest_bidder: seller.clone(),
            end_time,
            ended: false,
        };

        env.storage().instance().set(&DataKey::AuctionCount, &id);
        env.storage().instance().set(&DataKey::Auction(id), &auction);

        // Emit event
        env.events().publish(
            (AUCTION_CREATED, symbol_short!("id")),
            id,
        );

        id
    }

    /// Place a bid on an active auction
    pub fn place_bid(
        env: Env,
        auction_id: u64,
        bidder: Address,
        amount: i128,
    ) {
        bidder.require_auth();

        let mut auction: Auction = env
            .storage()
            .instance()
            .get(&DataKey::Auction(auction_id))
            .expect("Auction not found");

        // Validations (error handling)
        assert!(!auction.ended, "Auction already ended");
        assert!(
            env.ledger().timestamp() < auction.end_time,
            "Auction time expired"
        );
        assert!(
            amount > auction.highest_bid,
            "Bid must exceed current highest bid"
        );

        auction.highest_bid = amount;
        auction.highest_bidder = bidder.clone();

        env.storage()
            .instance()
            .set(&DataKey::Auction(auction_id), &auction);

        // Emit event
        env.events().publish(
            (BID_PLACED, symbol_short!("id")),
            (auction_id, bidder, amount),
        );
    }

    /// Read auction state (no auth needed)
    pub fn get_auction(env: Env, auction_id: u64) -> Auction {
        env.storage()
            .instance()
            .get(&DataKey::Auction(auction_id))
            .expect("Auction not found")
    }

    /// Get total number of auctions
    pub fn get_count(env: Env) -> u64 {
        env.storage()
            .instance()
            .get(&DataKey::AuctionCount)
            .unwrap_or(0)
    }

    /// End an auction and declare winner
    pub fn end_auction(env: Env, auction_id: u64) -> Address {
        let mut auction: Auction = env
            .storage()
            .instance()
            .get(&DataKey::Auction(auction_id))
            .expect("Auction not found");

        assert!(!auction.ended, "Already ended");
        assert!(
            env.ledger().timestamp() >= auction.end_time,
            "Auction still running"
        );

        auction.ended = true;

        env.storage()
            .instance()
            .set(&DataKey::Auction(auction_id), &auction);

        // Emit event
        env.events().publish(
            (AUCTION_ENDED, symbol_short!("id")),
            (auction_id, auction.highest_bidder.clone(), auction.highest_bid),
        );

        auction.highest_bidder
    }
}
