# SolPay Later

> Klarna for crypto. Mobile-native Pay-in-4, settled on Solana.

SolPay Later is a Solana Mobile dApp that lets shoppers split any purchase into 4 interest-free installments — every payment is a real on-chain Solana transaction signed via the **Mobile Wallet Adapter**. Built for the **Easy A Hackathon · Solana Mobile Track**.

## Pitch

People love Klarna because it lets them buy now and pay later without interest. Crypto-native shoppers don't have a Klarna — they pay full price up front in stablecoins or SOL, even when they'd rather spread the cost across a few weeks.

SolPay Later brings the BNPL UX that Klarna and Affirm pioneered to Solana Mobile:

- Browse a catalog (or scan a merchant QR with the phone camera)
- Tap **Pay in 4** on anything
- Sign installment 1 on the spot from your Solana mobile wallet
- The app schedules the remaining 3 payments two weeks apart
- When each installment is due, sign it in one tap — no card networks, no late-fee traps

For the hackathon every transaction lands on **Solana devnet** so you can demo it without real funds. Swap one constant in `src/solana/connection.ts` to ship to mainnet.
# VIDEO
https://drive.google.com/file/d/1W_jJrS_Vid8exwB157HAK0NfNqvNc3ia/view?usp=sharing
https://drive.google.com/file/d/1Yja_ZgFMnB5xBRhmYVWvxeN9MB815gil/view?usp=sharing
https://drive.google.com/file/d/1Lgdw3t8cWmERw5QR1R3i7ZG6REOxO-FP/view?usp=sharing

## Why it qualifies for the Solana Mobile Track

- Native **Android / React Native** app you can build into an APK
- Uses the **Mobile Wallet Adapter SDK** (`@solana-mobile/mobile-wallet-adapter-protocol-mobile`) for every signature — no custodial backend, no seed-phrase entry inside the app
- Uses **mobile-native features**: camera-based QR scanning to pay any merchant, haptic feedback at every signing step, and persistent local state so plans survive app restarts
- Talks to **Solana devnet** with `@solana/web3.js` and surfaces every signature on Solana Explorer

> ⚠️ **Note on MetaMask:** The hackathon spec requires Mobile Wallet Adapter for all signing. MetaMask doesn't natively support Solana on Android, so SolPay Later connects via MWA — which works with **Phantom**, **Solflare**, **Backpack**, the **Seeker Wallet**, and Solana Mobile's **fake-wallet** for local development.

## Features

| | |
|---|---|
| 🛍️ Pay-in-4 storefront | 8 sample products across fashion, tech, home, beauty, travel |
| 📅 Plan tracker | Active plans, paid / upcoming totals, per-installment status |
| ✍️ One-tap installment payment | MWA `signAndSendTransaction` against devnet |
| 📷 QR-to-Pay-in-4 | `expo-camera` scanner that drops you straight into checkout |
| ◎ Built-in faucet | Devnet airdrop button so demo users get test SOL without leaving the app |
| 🔍 Solana Explorer links | Every paid installment links to the on-chain signature |
| 📦 Persistent state | Wallet auth + plans saved locally with `AsyncStorage` |

## Tech stack

- **React Native 0.76** via Expo SDK 52
- **TypeScript**
- **@solana/web3.js**, **@solana/spl-token**
- **@solana-mobile/mobile-wallet-adapter-protocol-mobile** (v2)
- **React Navigation** (native stack + bottom tabs)
- **Zustand** for state, **AsyncStorage** for persistence
- **expo-camera** (mobile-native QR scanning)
- **expo-haptics** (mobile-native tactile feedback)
- **expo-linear-gradient**, custom theme system for the Klarna-inspired UI

## Project structure

```
src/
  components/        Button, Card, Pill, ProductCard, PlanCard, ScreenContainer
  data/products.ts   Sample catalog
  navigation/        Stack + bottom tab navigator
  screens/           Home, Product, Checkout, Plans, PlanDetail, PayInstallment, Connect, Scan, Profile
  solana/            connection, mwa, transactions, base64 utils
  store/             walletStore, plansStore (zustand)
  theme/             colors, spacing, radii, typography, shadow
  types/             Product, BnplPlan, Installment, navigation params
  utils/             format, polyfills
App.tsx              Root + state hydration
index.js             Polyfill + register
```

## Getting started

### Prerequisites

- **Node.js 20+**, **Java 17**, **Android Studio** (for Android SDK + emulator)
- An Android device or emulator running Android 10+
- A Solana mobile wallet on the device (or the [fake-wallet](https://docs.solanamobile.com/developers/development-tools/fake-wallet))

### Install

```bash
git clone <repo-url> solpay-later
cd solpay-later
npm install
```

### Generate the native Android project

The Mobile Wallet Adapter requires a real native build (Expo Go won't work).

```bash
npx expo prebuild --platform android --clean
```

### Run the dev build

```bash
# 1. Start Metro
npm run start

# 2. In a second terminal, build & install the dev client on a connected Android device/emulator
npm run android
```

### Build a release APK

```bash
cd android
./gradlew assembleRelease
# APK at android/app/build/outputs/apk/release/app-release.apk
```

(or use [EAS Build](https://docs.expo.dev/build/setup/) for cloud-signed APKs)

### Demoing without a real wallet

Solana Mobile ships a CLI fake-wallet that pretends to be Phantom for development:

```bash
npx @solana-mobile/fake-wallet
```

Install it on the emulator, run SolPay Later, tap **Connect wallet**, and it will route the MWA request to the fake-wallet so you can sign with a generated keypair.

## Demo script (for the submission video)

1. Open SolPay Later → tap the wallet card → **Connect wallet** (fake-wallet or Phantom on devnet)
2. Open **Profile** → tap **Airdrop 1 SOL** → balance updates
3. Back to **Shop** → pick *Cloud Runner Pros* → tap **Pay-in-4**
4. Review the schedule on Checkout → tap **Sign & pay**
5. The fake-wallet pops up → approve → return to a "plan complete" alert
6. Tap **View on Explorer** to show the signature on devnet
7. Open the **Plans** tab → see the new plan, 1/4 paid
8. Open the plan → tap **Pay** on installment 2 → sign → see the second on-chain payment land
9. Tap **Pay** tab → demo the QR scanner pointing at a `solpaylater://...` style URL

## Roadmap

- USDC SPL-token settlement instead of native SOL transfers
- On-chain BNPL escrow program (Anchor) so installments are enforced by a contract, not the client
- Merchant-facing "Receive Pay-in-4" screen that generates a payable QR
- Solana Pay deep links so any merchant can accept a Pay-in-4 plan today
- Credit scoring based on on-chain repayment history (Solana attestations / SAS)

## License

MIT
