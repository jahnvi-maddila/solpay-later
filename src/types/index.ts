export type Product = {
  id: string;
  title: string;
  brand: string;
  description: string;
  priceSol: number;
  priceUsd: number;
  emoji: string;
  bgColor: string;
  category: 'fashion' | 'tech' | 'home' | 'beauty' | 'travel';
};

export type InstallmentStatus = 'paid' | 'upcoming' | 'overdue';

export type Installment = {
  id: string;
  index: number;
  amountSol: number;
  amountUsd: number;
  dueDate: string;
  status: InstallmentStatus;
  signature?: string;
  paidAt?: string;
};

export type BnplPlan = {
  id: string;
  productId: string;
  productTitle: string;
  productEmoji: string;
  productBrand: string;
  productBgColor: string;
  totalSol: number;
  totalUsd: number;
  createdAt: string;
  installments: Installment[];
  walletAddress: string;
};

export type RootStackParamList = {
  Tabs: undefined;
  ProductDetail: { productId: string };
  Checkout: { productId: string };
  PlanDetail: { planId: string };
  PayInstallment: { planId: string; installmentId: string };
  Connect: { redirectTo?: keyof RootStackParamList } | undefined;
  Scan: undefined;
};

export type TabsParamList = {
  Home: undefined;
  Plans: undefined;
  Pay: undefined;
  Profile: undefined;
};
