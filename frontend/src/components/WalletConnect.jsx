export default function WalletConnect({ publicKey, connecting, onConnect, onDisconnect }) {
  const short = publicKey
    ? `${publicKey.slice(0, 6)}...${publicKey.slice(-4)}`
    : null;

  return (
    <div className="wallet-bar">
      <span className="app-title">⚡ StellarBid</span>
      {publicKey ? (
        <div className="wallet-info">
          <span className="wallet-address">{short}</span>
          <button className="btn btn-outline" onClick={onDisconnect}>
            Disconnect
          </button>
        </div>
      ) : (
        <button className="btn btn-primary" onClick={onConnect} disabled={connecting}>
          {connecting ? "Connecting..." : "Connect Wallet"}
        </button>
      )}
    </div>
  );
}
