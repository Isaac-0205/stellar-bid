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
  const [auctions, setAuctions] = useState([]);
  const [txStatus, setTxStatus] = useState(null);

  const fetchAuctions = useCallback(async () => {
    if (!publicKey) return;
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
      setTxStatus("pending");
      try {
        const hash = await callContract({
          method: "place_bid",
          args: [toU64(auctionId), toAddr(publicKey), toI128(amount)],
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

  return { auctions, txStatus, setTxStatus, createAuction, placeBid, fetchAuctions };
}
