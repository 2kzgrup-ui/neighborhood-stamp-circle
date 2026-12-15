export type PlanId = "gratis" | "essencial" | "pro";
export type SubscriptionStatus = "teste" | "ativa" | "atrasada" | "cancelada";
export type CardTheme = "tinta" | "lima" | "coral" | "ceu" | "violeta";
export type MovementType =
  | "cartao_emitido"
  | "selo_adicionado"
  | "selo_removido"
  | "recompensa_resgatada";

export interface Establishment {
  id: string;
  name: string;
  category: string;
  address: string;
  phone: string;
  ownerName: string;
  email: string;
  plan: PlanId;
  subscriptionStatus: SubscriptionStatus;
  active: boolean;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  active: boolean;
  createdAt: string;
}

export interface Reward {
  id: string;
  establishmentId: string;
  name: string;
  description: string;
  active: boolean;
}

/** A loyalty card model created by an establishment. */
export interface Program {
  id: string;
  establishmentId: string;
  name: string;
  description: string;
  stampsRequired: number;
  rewardId: string;
  theme: CardTheme;
  active: boolean;
}

/** One customer's card in one program. `code` is what a future QR/NFC/wallet pass carries. */
export interface Card {
  id: string;
  code: string;
  programId: string;
  establishmentId: string;
  customerId: string;
  stamps: number;
  redeemedCount: number;
  createdAt: string;
}

export interface Movement {
  id: string;
  cardId: string;
  establishmentId: string;
  customerId: string;
  type: MovementType;
  amount: number;
  note: string;
  createdAt: string;
}

export interface Session {
  customerId: string | null;
  establishmentId: string | null;
}

export interface AppData {
  establishments: Establishment[];
  customers: Customer[];
  rewards: Reward[];
  programs: Program[];
  cards: Card[];
  movements: Movement[];
  session: Session;
}
