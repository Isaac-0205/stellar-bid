import { useState, useCallback } from "react";
import {
  StellarWalletsKit,
  Networks,
} from "@creit.tech/stellar-wallets-kit";
import { FreighterModule, FREIGHTER_ID } from "@creit.tech/stellar-wallets-kit/modules/freighter";
import { xBullModule } from "@creit.tech/stellar-wallets-kit/modules/xbull";

let kitInitialized = false;

function ensureKit() {
  if (!kitInitialized) {
    StellarWalletsKit.init({
      network: Networks.TESTNET,
      selectedWalletId: FREIGHTER_ID,
      modules: [new FreighterModule(), new xBullModule()],
    });
    kitInitialized = true;
  }
}

export function useWallet() {
  const [publicKey, setPublicKey] = useState(null);
  const [walletId, setWalletId] = useState(null);
  const [connecting, setConnecting] = useState(false);

  const connect = useCallback(async () => {
    ensureKit();
    setConnecting(true);
    try {
      const { address } = await StellarWalletsKit.authModal();
      setPublicKey(address);
      setWalletId(StellarWalletsKit.selectedModule.productId);
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    ensureKit();
    await StellarWalletsKit.disconnect();
    setPublicKey(null);
    setWalletId(null);
  }, []);

  const signTx = useCallback(async (xdr) => {
    ensureKit();
    const { signedTxXdr } = await StellarWalletsKit.signTransaction(xdr, {
      networkPassphrase: import.meta.env.VITE_NETWORK_PASSPHRASE,
    });
    return signedTxXdr;
  }, []);

  return { publicKey, walletId, connecting, connect, disconnect, signTx };
}
