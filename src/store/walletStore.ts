import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  PublicKey,
  Transaction,
  TransactionSignature,
  VersionedTransaction,
} from '@solana/web3.js';
import { create } from 'zustand';
import { connection } from '@/solana/connection';
import {
  authorizeWallet,
  deauthorizeWallet,
  signAndSendTransaction as mwaSignAndSend,
  type AuthorizedAccount,
} from '@/solana/mwa';
import {
  clearDemoWallet,
  createDemoWallet,
  demoSignAndSend,
  loadDemoWallet,
  type DemoWallet,
} from '@/solana/demoWallet';
import { getBalanceSol, requestAirdrop } from '@/solana/transactions';

const STORAGE_KEY = 'solpaylater.wallet.v1';

export type WalletMode = 'mwa' | 'demo';

type StoredAccount =
  | { mode: 'mwa'; mwa: AuthorizedAccount }
  | { mode: 'demo'; demo: DemoWallet };

type WalletState = {
  mode: WalletMode | null;
  account: StoredAccount | null;
  publicKey: string | null;
  authToken: string | null;
  balanceSol: number | null;
  connecting: boolean;
  airdropping: boolean;
  error: string | null;

  hydrate: () => Promise<void>;
  connectMwa: () => Promise<boolean>;
  connectDemo: () => Promise<boolean>;
  disconnect: () => Promise<void>;
  refreshBalance: () => Promise<void>;
  airdrop: (sol?: number) => Promise<string | null>;
  signAndSend: (
    txn: Transaction | VersionedTransaction,
  ) => Promise<TransactionSignature>;
};

async function persist(account: StoredAccount | null) {
  if (!account) {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return;
  }
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(account));
}

function deriveDisplay(account: StoredAccount | null) {
  if (!account) return { publicKey: null, authToken: null, mode: null };
  if (account.mode === 'mwa') {
    return {
      publicKey: account.mwa.publicKey,
      authToken: account.mwa.authToken,
      mode: 'mwa' as const,
    };
  }
  return {
    publicKey: account.demo.publicKey,
    authToken: null,
    mode: 'demo' as const,
  };
}

export const useWallet = create<WalletState>((set, get) => ({
  mode: null,
  account: null,
  publicKey: null,
  authToken: null,
  balanceSol: null,
  connecting: false,
  airdropping: false,
  error: null,

  async hydrate() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as StoredAccount;
      set({ account: parsed, ...deriveDisplay(parsed) });
      get().refreshBalance().catch(() => undefined);
    } catch (err) {
      console.warn('wallet hydrate failed', err);
    }
  },

  async connectMwa() {
    try {
      set({ connecting: true, error: null });
      const existing =
        get().account?.mode === 'mwa'
          ? (get().account as Extract<StoredAccount, { mode: 'mwa' }>).mwa
          : undefined;
      const mwa = await authorizeWallet(existing?.authToken);
      const account: StoredAccount = { mode: 'mwa', mwa };
      set({ account, connecting: false, ...deriveDisplay(account) });
      await persist(account);
      get().refreshBalance().catch(() => undefined);
      return true;
    } catch (err: any) {
      const message =
        err?.message ??
        'Could not connect to a Solana mobile wallet. If you are running in Expo Go or a browser, try the Demo wallet instead.';
      set({ connecting: false, error: message });
      return false;
    }
  },

  async connectDemo() {
    try {
      set({ connecting: true, error: null });
      let demo = await loadDemoWallet();
      if (!demo) demo = await createDemoWallet();
      const account: StoredAccount = { mode: 'demo', demo };
      set({ account, connecting: false, ...deriveDisplay(account) });
      await persist(account);
      get().refreshBalance().catch(() => undefined);
      return true;
    } catch (err: any) {
      set({
        connecting: false,
        error: err?.message ?? 'Could not create a demo wallet.',
      });
      return false;
    }
  },

  async disconnect() {
    const account = get().account;
    if (account?.mode === 'mwa') {
      try {
        await deauthorizeWallet(account.mwa.authToken);
      } catch (err) {
        console.warn('deauthorize failed', err);
      }
    }
    if (account?.mode === 'demo') {
      await clearDemoWallet();
    }
    await persist(null);
    set({
      account: null,
      mode: null,
      publicKey: null,
      authToken: null,
      balanceSol: null,
    });
  },

  async refreshBalance() {
    const pk = get().publicKey;
    if (!pk) {
      set({ balanceSol: null });
      return;
    }
    try {
      const sol = await getBalanceSol(new PublicKey(pk));
      set({ balanceSol: sol });
    } catch (err) {
      console.warn('balance refresh failed', err);
    }
  },

  async airdrop(sol = 1) {
    const pk = get().publicKey;
    if (!pk) return null;
    set({ airdropping: true, error: null });

    // Try progressively smaller amounts since devnet rate-limits 1 SOL aggressively
    const amounts = [sol, sol / 2, 0.25, 0.1].filter((a) => a > 0);
    let lastError: string | null = null;

    for (const amount of amounts) {
      try {
        const sig = await requestAirdrop(new PublicKey(pk), amount);
        const latest = await connection.getLatestBlockhash('confirmed');
        await connection.confirmTransaction(
          {
            signature: sig,
            blockhash: latest.blockhash,
            lastValidBlockHeight: latest.lastValidBlockHeight,
          },
          'confirmed',
        );
        await get().refreshBalance();
        set({ airdropping: false });
        return sig;
      } catch (err: any) {
        lastError = err?.message ?? 'Unknown error';
        // If it's a rate-limit, try a smaller amount; otherwise bail
        const msg = lastError ?? '';
        const isRateLimit =
          /429|rate|airdrop limit|faucet/i.test(msg) ||
          /Internal error/i.test(msg);
        if (!isRateLimit) break;
      }
    }

    set({
      airdropping: false,
      error:
        lastError ??
        'Devnet faucet is rate-limited. Use the web faucet at faucet.solana.com.',
    });
    return null;
  },

  async signAndSend(txn) {
    const account = get().account;
    if (!account) throw new Error('No wallet connected');
    if (account.mode === 'mwa') {
      return await mwaSignAndSend(account.mwa.authToken, txn);
    }
    return await demoSignAndSend(account.demo, txn);
  },
}));
