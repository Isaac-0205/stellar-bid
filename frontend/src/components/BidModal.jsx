import { useState } from "react";

const STATUS_UI = {
  pending: { label: "Submitting to chain...", cls: "status-pending" },
  success: { label: "✓ Bid placed successfully!", cls: "status-success" },
  failed:  { label: "✗ Transaction failed",       cls: "status-failed" },
  timeout: { label: "✗ Timed out",                cls: "status-failed" },
};

export default function BidModal({ auction, txStatus, onBid, onClose }) {
  const [amount, setAmount] = useState("");
  const minBid = (Number(auction.highest_bid) / 1e7 + 0.0000001).toFixed(7);

  async function handleBid() {
    const stroops = Math.floor(parseFloat(amount) * 1e7);
    await onBid({ auctionId: Number(auction.id), amount: stroops });
  }

  const statusUi = STATUS_UI[txStatus];
  const isPending = txStatus === "pending";

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>Place a Bid</h2>
        <p className="modal-subtitle">{auction.item_name}</p>

        <label>Your bid (XLM)</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={`Min ${(Number(auction.highest_bid) / 1e7 + 0.01).toFixed(2)} XLM`}
          step="0.01"
          disabled={isPending}
        />

        {statusUi && (
          <div className={`tx-status ${statusUi.cls}`}>
            {isPending && <span className="spinner" />}
            {statusUi.label}
          </div>
        )}

        <div className="modal-actions">
          <button className="btn btn-outline" onClick={onClose} disabled={isPending}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleBid}
            disabled={isPending || !amount || parseFloat(amount) * 1e7 <= Number(auction.highest_bid)}
          >
            {isPending ? "Pending..." : "Confirm Bid"}
          </button>
        </div>
      </div>
    </div>
  );
}
