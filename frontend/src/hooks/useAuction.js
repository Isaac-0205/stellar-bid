import { useState, useEffect, useCallback } from "react";
import {
  readContract,
  callContract,
  pollStatus,
  classifyError,
  toU64,
  toI128,
  toStr,
  toAddr,
} from "../utils/stellar";

export function useAuction(publicKey, signTx) {
  const [auctions,  setAuctions]  = useState([]);
  const [txStatus,  setTxStatus]  = useState(null);
  const [txStep,    setTxStep]    = useState(0);   // 0=idle 1-4=stages 5=confirming
  const [txError,   setTxError]   = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchAuctions = useCallback(async () => {
    if (!publicKey) return;
    setIsLoading(true);
    try {
      const count = await readContract({ method: "get_count", publicKey });
      const total = Number(count);
      const items = [];
      for (let i = 1; i <= total; i++) {
        const a = await readContract({
          method: "get_auction",
          args: [toU64(i)],
          publicKey,
        });
        items.push(a);
      }
      setAuctions(items);
    } catch (e) {
      console.error("fetchAuctions error:", e);
    } finally {
      setIsLoading(false);
    }
  }, [publicKey]);

  // Real-time polling every 10 seconds
  useEffect(() => {
    if (!publicKey) return;
    fetchAuctions();
    const id = setInterval(fetchAuctions, 10000);
    return () => clearInterval(id);
  }, [fetchAuctions, publicKey]);

  const createAuction = useCallback(
    async ({ itemName, itemDesc, startingPrice, durationSecs }) => {
      setTxStatus("pending");
      try {
        const hash = await callContract({
          method: "create_auction",
          args: [
            toAddr(publicKey),
            toStr(itemName),
            toStr(itemDesc),
            toI128(startingPrice),
            toU64(durationSecs),
          ],
          publicKey,
          signTx,
        });
        await pollStatus(hash, setTxStatus);
        await fetchAuctions();
      } catch (e) {
        setTxStatus("failed");
        throw classifyError(e);
      }
    },
    [publicKey, signTx, fetchAuctions]
  );

  const placeBid = useCallback(
    async ({ auctionId, amount }) => {
      setTxStep(0);
      setTxError(null);
      setTxStatus("pending");
      try {
        const hash = await callContract({
          method: "place_bid",
          args: [toU64(auctionId), toAddr(publicKey), toI128(amount)],
          publicKey,
          signTx,
          onStep: setTxStep,
        });
        setTxStep(5); // confirming on chain
        await pollStatus(hash, setTxStatus);
        await fetchAuctions();
        setTimeout(() => setTxStep(0), 3000);
      } catch (e) {
        setTxError(e.message);
        setTxStatus("failed");
        setTimeout(() => { setTxStep(0); setTxError(null); }, 4000);
        throw classifyError(e);
      }
    },
    [publicKey, signTx, fetchAuctions]
  );

  return {
    auctions,
    txStatus, setTxStatus,
    txStep,   setTxStep,
    txError,
    isLoading,
    createAuction,
    placeBid,
    fetchAuctions,
  };
}
