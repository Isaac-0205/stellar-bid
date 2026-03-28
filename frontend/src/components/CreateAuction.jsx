import { useState } from "react";

export default function CreateAuction({ onCreate, txStatus }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    itemName: "", itemDesc: "", startingPrice: "", durationHours: "24",
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function handleSubmit() {
    await onCreate({
      itemName:      form.itemName,
      itemDesc:      form.itemDesc,
      startingPrice: Math.floor(parseFloat(form.startingPrice) * 1e7),
      durationSecs:  parseInt(form.durationHours) * 3600,
    });
    setOpen(false);
    setForm({ itemName: "", itemDesc: "", startingPrice: "", durationHours: "24" });
  }

  if (!open) {
    return (
      <button className="btn btn-primary create-btn" onClick={() => setOpen(true)}>
        + Create Auction
      </button>
    );
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>Create Auction</h2>
        <label>Item name</label>
        <input value={form.itemName} onChange={set("itemName")} placeholder="e.g. Vintage Guitar" />
        <label>Description</label>
        <textarea value={form.itemDesc} onChange={set("itemDesc")} placeholder="Describe your item..." />
        <label>Starting price (XLM)</label>
        <input type="number" min="0" step="0.01" value={form.startingPrice} onChange={set("startingPrice")} placeholder="10" />
        <label>Duration (hours)</label>
        <input type="number" min="1" value={form.durationHours} onChange={set("durationHours")} />
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={() => setOpen(false)}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={txStatus === "pending" || !form.itemName || !form.startingPrice}
          >
            {txStatus === "pending" ? "Creating..." : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}
