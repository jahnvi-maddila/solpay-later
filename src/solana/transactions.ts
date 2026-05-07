import {
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionSignature,
  VersionedTransaction,
} from '@solana/web3.js';
import { connection } from './connection';

/**
 * The "merchant treasury" — in a real app this would be the seller's address.
 * For the hackathon, we use a fixed devnet address so payments are visible
 * on Solana Explorer.
 */
export const MERCHANT_TREASURY = new PublicKey(
  '3xDU4kYn8GfsZHNGsqo2zoDQNYeyPj4kPUhTnQAkW8eq',
);

export type Signer = (
  txn: Transaction | VersionedTransaction,
) => Promise<TransactionSignature>;

export async function payInstallment(params: {
  signAndSend: Signer;
  payerPublicKey: PublicKey;
  amountSol: number;
  recipient?: PublicKey;
}): Promise<TransactionSignature> {
  const { signAndSend, payerPublicKey, amountSol, recipient } = params;
  const lamports = Math.max(1, Math.round(amountSol * LAMPORTS_PER_SOL));

  const tx = new Transaction();
  tx.feePayer = payerPublicKey;
  tx.add(
    SystemProgram.transfer({
      fromPubkey: payerPublicKey,
      toPubkey: recipient ?? MERCHANT_TREASURY,
      lamports,
    }),
  );

  return await signAndSend(tx);
}

export async function getBalanceSol(pubkey: PublicKey): Promise<number> {
  const lamports = await connection.getBalance(pubkey, 'confirmed');
  return lamports / LAMPORTS_PER_SOL;
}

export async function requestAirdrop(
  pubkey: PublicKey,
  sol = 1,
): Promise<TransactionSignature> {
  return await connection.requestAirdrop(pubkey, sol * LAMPORTS_PER_SOL);
}
