import {
  Contract,
  TransactionBuilder,
  BASE_FEE,
  nativeToScVal,
  Address,
  scValToNative,
  rpc,
} from "@stellar/stellar-sdk";

export const RPC_URL = import.meta.env.VITE_RPC_URL;
export const CONTRACT_ID = import.meta.env.VITE_CONTRACT_ID;
export const NETWORK_PASSPHRASE = import.meta.env.VITE_NETWORK_PASSPHRASE;

export const server = new rpc.Server(RPC_URL);
export const contract = new Contract(CONTRACT_ID);

// Error classifier

export function classifyError(error) {
  const msg = error?.message?.toLowerCase() ?? "";

  if (
    msg.includes("no wallet") ||
    msg.includes("not installed") ||
    msg.includes("not found") ||
    msg.includes("object not found")
  ) {
    return {
      type: "WALLET_NOT_FOUND",
      title: "Wallet not found",
      detail: "Please install Freighter or another supported wallet.",
    };
  }

  if (
    msg.includes("user declined") ||
    msg.includes("rejected") ||
    msg.includes("denied") ||
    msg.includes("cancelled")
  ) {
    return {
      type: "USER_REJECTED",
      title: "Transaction rejected",
      detail: "You declined the transaction in your wallet.",
    };
  }

  if (
    msg.includes("insufficient") ||
    msg.includes("balance") ||
    msg.includes("underfunded")
  ) {
    return {
      type: "INSUFFICIENT_BALANCE",
      title: "Insufficient balance",
      detail: "Your wallet doesn't have enough XLM for this transaction.",
    };
  }

  return {
    type: "UNKNOWN",
    title: "Something went wrong",
    detail: error?.message ?? "Unknown error occurred.",
  };
}

export async function callContract({ method, args, publicKey, signTx, onStep }) {
  onStep?.(1); // Build
  const account = await server.getAccount(publicKey);
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  onStep?.(2); // Simulate
  const simResult = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(simResult)) {
    throw new Error(simResult.error);
  }
  const assembled = rpc.assembleTransaction(tx, simResult).build();

  onStep?.(3); // Sign
  const signedXdr = await signTx(assembled.toXDR());

  onStep?.(4); // Submit
  const submitted = await server.sendTransaction(
    TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE)
  );
  if (submitted.status === "ERROR") {
    throw new Error(submitted.errorResult?.result().toString() ?? "Submit error");
  }

  return submitted.hash;
}

export async function pollStatus(hash, onStatus) {
  onStatus("pending");
  let attempts = 0;

  while (attempts < 30) {
    await new Promise((r) => setTimeout(r, 2000));
    const result = await server.getTransaction(hash);

    if (result.status === "SUCCESS") {
      onStatus("success");
      return result;
    }
    if (result.status === "FAILED") {
      onStatus("failed");
      throw new Error("Transaction failed on chain");
    }
    attempts++;
  }

  onStatus("timeout");
  throw new Error("Transaction timed out");
}

export async function readContract({ method, args = [], publicKey }) {
  const account = await server.getAccount(publicKey);

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const result = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(result)) {
    throw new Error(result.error);
  }

  if (!result.result?.retval) {
    throw new Error("No return value from simulation");
  }

  return scValToNative(result.result.retval);
}

export const toU64 = (n) => nativeToScVal(n, { type: "u64" });
export const toI128 = (n) => nativeToScVal(n, { type: "i128" });
export const toStr = (s) => nativeToScVal(s, { type: "string" });
export const toAddr = (a) => new Address(a).toScVal();
