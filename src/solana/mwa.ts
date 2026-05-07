import {
  PublicKey,
  Transaction,
  TransactionSignature,
  VersionedTransaction,
} from '@solana/web3.js';
import { Platform } from 'react-native';
import { toUint8Array, fromUint8Array } from './base64';
import { APP_IDENTITY, CLUSTER, connection } from './connection';

export type AuthorizedAccount = {
  address: string;
  publicKey: string;
  label?: string;
  authToken: string;
};

const NOT_AVAILABLE_MESSAGE =
  'Mobile Wallet Adapter is only available in a native Android build. Use the Demo wallet for now, then build for Android with `npm run android` to use Phantom/Solflare/Backpack.';

type MwaModule = typeof import('@solana-mobile/mobile-wallet-adapter-protocol-web3js');

function getMwaModule(): MwaModule {
  if (Platform.OS !== 'android') {
    throw new Error(NOT_AVAILABLE_MESSAGE);
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const mod = require('@solana-mobile/mobile-wallet-adapter-protocol-web3js');
    return mod as MwaModule;
  } catch (err) {
    throw new Error(NOT_AVAILABLE_MESSAGE);
  }
}

export async function authorizeWallet(
  authToken?: string,
): Promise<AuthorizedAccount> {
  const { transact } = getMwaModule();
  return await transact(async (wallet) => {
    const auth = authToken
      ? await wallet.reauthorize({
          auth_token: authToken,
          identity: APP_IDENTITY,
        })
      : await wallet.authorize({
          chain: `solana:${CLUSTER}`,
          identity: APP_IDENTITY,
        });

    const account = auth.accounts[0];
    return {
      address: account.address,
      publicKey: new PublicKey(toUint8Array(account.address)).toBase58(),
      label: account.label,
      authToken: auth.auth_token,
    };
  });
}

export async function deauthorizeWallet(authToken: string) {
  const { transact } = getMwaModule();
  await transact(async (wallet) => {
    await wallet.deauthorize({ auth_token: authToken });
  });
}

export async function signAndSendTransaction(
  authToken: string,
  txn: Transaction | VersionedTransaction,
): Promise<TransactionSignature> {
  const { transact } = getMwaModule();
  return await transact(async (wallet) => {
    await wallet.reauthorize({
      auth_token: authToken,
      identity: APP_IDENTITY,
    });

    if (txn instanceof Transaction) {
      const latest = await connection.getLatestBlockhash('confirmed');
      txn.recentBlockhash = latest.blockhash;
    }

    const signatures = await wallet.signAndSendTransactions({
      transactions: [txn as Transaction],
    });
    return signatures[0];
  });
}

export { fromUint8Array, toUint8Array };
