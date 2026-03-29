import { useState } from "react";
import { useWallet }    from "./hooks/useWallet";
import { useAuction }   from "./hooks/useAuction";
import WalletConnect    from "./components/WalletConnect";
import CreateAuction    from "./components/CreateAuction";
import AuctionCard      from "./components/AuctionCard";
import BidModal         from "./components/BidModal";
import ErrorToast       from "./components/ErrorToast";
import SkeletonCard     from "./components/SkeletonCard";
import "./index.css";

export default function App() {
  const { publicKey, connecting, connect, disconnect, signTx } = useWallet();
  const {
    auctions,
    txStatus, setTxStatus,
    txStep,   txError,
    isLoading,
    createAuction, placeBid,
  } = useAuction(publicKey, signTx);

  const [selectedAuction, setSelectedAuction] = useState(null);
  const [error, setError] = useState(null);

  async function handleCreate(params) {
    try {
      await createAuction(params);
    } catch (e) {
      setError(e);
    }
  }

  async function handleBid(params) {
    try {
      await placeBid(params);
    } catch (e) {
      setError(e);
    }
  }

  // Show skeletons only on the very first load (no auctions fetched yet)
  const showSkeletons = isLoading && auctions.length === 0;

  return (
    <div className="app">
      <WalletConnect
        publicKey={publicKey}
        connecting={connecting}
        onConnect={connect}
        onDisconnect={disconnect}
      />

      <main className="main">
        {!publicKey ? (
          <div className="hero">
            <h1>Real-time Auctions on Stellar</h1>
            <p>Connect your wallet to start bidding or create an auction.</p>
            <button className="btn btn-primary btn-lg" onClick={connect}>
              Connect Wallet
            </button>
          </div>
        ) : (
          <>
            <div className="section-header">
              <h2>Live Auctions ({auctions.length})</h2>
              <CreateAuction onCreate={handleCreate} txStatus={txStatus} />
            </div>

            {showSkeletons ? (
              <div className="auction-grid">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            ) : auctions.length === 0 ? (
              <div className="empty">
                <p>No auctions yet — create the first one!</p>
              </div>
            ) : (
              <div className="auction-grid">
                {auctions.map((a) => (
                  <AuctionCard
                    key={Number(a.id)}
                    auction={a}
                    publicKey={publicKey}
                    onBid={setSelectedAuction}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {selectedAuction && (
        <BidModal
          auction={selectedAuction}
          txStatus={txStatus}
          txStep={txStep}
          txError={txError}
          onBid={handleBid}
          onClose={() => { setSelectedAuction(null); setTxStatus(null); }}
        />
      )}

      <ErrorToast error={error} onClose={() => setError(null)} />
    </div>
  );
}
