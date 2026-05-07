import { Connection, clusterApiUrl } from '@solana/web3.js';

export const RPC_ENDPOINT =
  process.env.EXPO_PUBLIC_RPC_ENDPOINT ?? clusterApiUrl('devnet');

export const CLUSTER: 'devnet' | 'mainnet-beta' | 'testnet' = 'devnet';

export const connection = new Connection(RPC_ENDPOINT, {
  commitment: 'confirmed',
});

export const APP_IDENTITY = {
  name: 'SolPay Later',
  uri: 'https://solpaylater.app',
  icon: 'favicon.ico',
};

export const explorerUrl = (signature: string) =>
  `https://explorer.solana.com/tx/${signature}?cluster=${CLUSTER}`;

export const explorerAddressUrl = (address: string) =>
  `https://explorer.solana.com/address/${address}?cluster=${CLUSTER}`;
