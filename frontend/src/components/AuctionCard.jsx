import { useState, useEffect } from "react";

function useCountdown(endTime) {
  const calc = () => Math.max(0, Number(endTime) - Math.floor(Date.now() / 1000));
  const [remaining, setRemaining] = useState(calc);

  useEffect(() => {
    const id = setInterval(() => setRemaining(calc()), 1000);
    return () => clearInterval(id);
  }, [endTime]);

  const h = Math.floor(remaining / 3600);
  const m = Math.floor((remaining % 3600) / 60);
  const s = remaining % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return { remaining, display: `${h}h ${pad(m)}m ${pad(s)}s` };
}

export default function AuctionCard({ auction, publicKey, onBid }) {
  const { remaining, display } = useCountdown(auction.end_time);
  const isEnded  = auction.ended || remaining === 0;
  const isOwner  = publicKey && auction.seller === publicKey;
  const highBid  = (Number(auction.highest_bid) / 1e7).toFixed(2);

  return (
    <div className={`auction-card ${isEnded ? "ended" : ""}`}>
      <div className="card-header">
        <span className="auction-id">#{Number(auction.id)}</span>
        <span className={`badge ${isEnded ? "badge-ended" : "badge-live"}`}>
          {isEnded ? "Ended" : "Live"}
        </span>
      </div>

      <h3>{auction.item_name}</h3>
      <p className="item-desc">{auction.item_desc}</p>

      <div className="bid-info">
        <div>
          <span className="label">Highest bid</span>
          <span className="bid-amount">{highBid} XLM</span>
        </div>
        <div>
          <span className="label">Time left</span>
          <span className={`countdown ${remaining < 300 && !isEnded ? "urgent" : ""}`}>
            {isEnded ? "—" : display}
          </span>
        </div>
      </div>

      {isEnded && (
        <div className="winner-banner">
          Winner: {auction.highest_bidder.slice(0,6)}...{auction.highest_bidder.slice(-4)}
        </div>
      )}

      <div className="card-footer">
        <span className="seller">
          {auction.seller.slice(0, 6)}...{auction.seller.slice(-4)}
        </span>
        {!isEnded && !isOwner && publicKey && (
          <button className="btn btn-primary" onClick={() => onBid(auction)}>
            Place Bid
          </button>
        )}
        {isOwner && <span className="your-auction">Your auction</span>}
      </div>
    </div>
  );
}
