import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Keypair,
  Transaction,
  TransactionSignature,
  VersionedTransaction,
} from '@solana/web3.js';
import { Buffer } from 'buffer';
import { connection } from './connection';

const STORAGE_KEY = 'solpaylater.demoWallet.v1';

export type DemoWallet = {
  publicKey: string;
  secretKeyBase64: string;
};

export async function loadDemoWallet(): Promise<DemoWallet | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DemoWallet;
  } catch {
    return null;
  }
}

export async function createDemoWallet(): Promise<DemoWallet> {
  const kp = Keypair.generate();
  const wallet: DemoWallet = {
    publicKey: kp.publicKey.toBase58(),
    secretKeyBase64: Buffer.from(kp.secretKey).toString('base64'),
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(wallet));
  return wallet;
}

export async function clearDemoWallet() {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

export function demoKeypair(wallet: DemoWallet): Keypair {
  const secret = new Uint8Array(Buffer.from(wallet.secretKeyBase64, 'base64'));
  return Keypair.fromSecretKey(secret);
}

export async function demoSignAndSend(
  wallet: DemoWallet,
  txn: Transaction | VersionedTransaction,
): Promise<TransactionSignature> {
  const kp = demoKeypair(wallet);

  if (txn instanceof Transaction) {
    const latest = await connection.getLatestBlockhash('confirmed');
    txn.recentBlockhash = latest.blockhash;
    txn.feePayer = kp.publicKey;
    txn.sign(kp);
    const sig = await connection.sendRawTransaction(txn.serialize(), {
      skipPreflight: false,
      preflightCommitment: 'confirmed',
    });
    await connection.confirmTransaction(
      {
        signature: sig,
        blockhash: latest.blockhash,
        lastValidBlockHeight: latest.lastValidBlockHeight,
      },
      'confirmed',
    );
    return sig;
  }

  txn.sign([kp]);
  const sig = await connection.sendRawTransaction(txn.serialize(), {
    skipPreflight: false,
    preflightCommitment: 'confirmed',
  });
  return sig;
}
