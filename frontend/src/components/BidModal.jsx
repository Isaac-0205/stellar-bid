import { useState } from "react";
import TxProgress from "./TxProgress";

const STATUS_UI = {
  success: { label: "✓ Bid placed successfully!", cls: "status-success" },
  failed:  { label: "✗ Transaction failed",       cls: "status-failed" },
  timeout: { label: "✗ Timed out",                cls: "status-failed" },
};

export default function BidModal({ auction, txStatus, txStep, txError, onBid, onClose }) {
  const [amount, setAmount] = useState("");

  async function handleBid() {
    const stroops = Math.floor(parseFloat(amount) * 1e7);
    await onBid({ auctionId: Number(auction.id), amount: stroops });
  }

  const isPending  = txStatus === "pending";
  const showSteps  = txStep > 0;
  const statusUi   = !showSteps ? STATUS_UI[txStatus] : null;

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

        {showSteps && <TxProgress currentStep={txStep} error={txError} />}

        {statusUi && (
          <div className={`tx-status ${statusUi.cls}`}>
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
