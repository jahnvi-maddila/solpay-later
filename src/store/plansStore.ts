import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import type { BnplPlan, Installment, Product } from '@/types';

const STORAGE_KEY = 'solpaylater.plans.v1';

const NUM_INSTALLMENTS = 4;
const WEEKS_BETWEEN = 2;

type PlansState = {
  plans: BnplPlan[];
  hydrated: boolean;
  hydrate: () => Promise<void>;
  createPlan: (input: {
    product: Product;
    walletAddress: string;
    firstSignature: string;
  }) => Promise<BnplPlan>;
  markInstallmentPaid: (
    planId: string,
    installmentId: string,
    signature: string,
  ) => Promise<void>;
  removePlan: (planId: string) => Promise<void>;
  getPlan: (planId: string) => BnplPlan | undefined;
};

async function persist(plans: BnplPlan[]) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
}

function buildInstallments(product: Product, now: Date): Installment[] {
  const each = product.priceSol / NUM_INSTALLMENTS;
  const eachUsd = product.priceUsd / NUM_INSTALLMENTS;
  return Array.from({ length: NUM_INSTALLMENTS }).map((_, i) => {
    const due = new Date(now);
    due.setDate(due.getDate() + i * 7 * WEEKS_BETWEEN);
    return {
      id: `inst-${i}-${Math.random().toString(36).slice(2, 8)}`,
      index: i,
      amountSol: Number(each.toFixed(4)),
      amountUsd: Number(eachUsd.toFixed(2)),
      dueDate: due.toISOString(),
      status: i === 0 ? 'paid' : 'upcoming',
    };
  });
}

export const usePlans = create<PlansState>((set, get) => ({
  plans: [],
  hydrated: false,

  async hydrate() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const plans = raw ? (JSON.parse(raw) as BnplPlan[]) : [];
      set({ plans, hydrated: true });
    } catch (err) {
      console.warn('plans hydrate failed', err);
      set({ hydrated: true });
    }
  },

  async createPlan({ product, walletAddress, firstSignature }) {
    const now = new Date();
    const installments = buildInstallments(product, now);
    installments[0] = {
      ...installments[0],
      status: 'paid',
      signature: firstSignature,
      paidAt: now.toISOString(),
    };

    const plan: BnplPlan = {
      id: `plan-${now.getTime().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 6)}`,
      productId: product.id,
      productTitle: product.title,
      productEmoji: product.emoji,
      productBrand: product.brand,
      productBgColor: product.bgColor,
      totalSol: product.priceSol,
      totalUsd: product.priceUsd,
      createdAt: now.toISOString(),
      installments,
      walletAddress,
    };
    const plans = [plan, ...get().plans];
    set({ plans });
    await persist(plans);
    return plan;
  },

  async markInstallmentPaid(planId, installmentId, signature) {
    const plans = get().plans.map((plan) => {
      if (plan.id !== planId) return plan;
      return {
        ...plan,
        installments: plan.installments.map((inst) =>
          inst.id === installmentId
            ? {
                ...inst,
                status: 'paid' as const,
                signature,
                paidAt: new Date().toISOString(),
              }
            : inst,
        ),
      };
    });
    set({ plans });
    await persist(plans);
  },

  async removePlan(planId) {
    const plans = get().plans.filter((p) => p.id !== planId);
    set({ plans });
    await persist(plans);
  },

  getPlan(planId) {
    return get().plans.find((p) => p.id === planId);
  },
}));
