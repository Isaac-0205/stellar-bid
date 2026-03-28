import { useEffect } from "react";

const ICONS = {
  WALLET_NOT_FOUND:     "🔌",
  USER_REJECTED:        "🚫",
  INSUFFICIENT_BALANCE: "💸",
  UNKNOWN:              "⚠️",
};

export default function ErrorToast({ error, onClose }) {
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, [error, onClose]);

  if (!error) return null;

  return (
    <div className="error-toast">
      <span className="error-icon">{ICONS[error.type] ?? "⚠️"}</span>
      <div>
        <strong>{error.title}</strong>
        <p>{error.detail}</p>
      </div>
      <button onClick={onClose}>✕</button>
    </div>
  );
}
