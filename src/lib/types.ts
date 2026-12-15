export type PlanId = "gratis" | "essencial" | "pro";
export type SubscriptionStatus = "teste" | "ativa" | "atrasada" | "cancelada";
export type CardTheme = "tinta" | "lima" | "coral" | "ceu" | "violeta";
export type StaffRole = "owner" | "manager" | "attendant";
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

export interface EstablishmentInput {
  name: string;
  category: string;
  address: string;
  phone: string;
  ownerName: string;
  email: string;
}

export interface Customer {
  id: string;
  userId: string | null;
  name: string;
  phone: string;
  email: string;
  active: boolean;
  createdAt: string;
}

export interface StaffMember {
  id: string;
  establishmentId: string;
  userId: string;
  role: StaffRole;
  displayName: string;
  email: string;
  active: boolean;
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
  walletSerial: string;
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

export interface MovementCount {
  establishmentId: string;
  type: MovementType;
  total: number;
}

export interface Device {
  id: string;
  deviceKey: string;
  label: string;
  platform: string;
  lastSeenAt: string;
}

export interface Session {
  customerId: string | null;
  establishmentId: string | null;
}

export interface AppUser {
  id: string;
  email: string;
  name: string;
}

/** Everything the signed-in user is allowed to see, as the database returned it. */
export interface LoadedData {
  user: AppUser;
  isAdmin: boolean;
  establishments: Establishment[];
  customers: Customer[];
  staff: StaffMember[];
  rewards: Reward[];
  programs: Program[];
  cards: Card[];
  /** Latest movements only; totals come from movementCounts. */
  movements: Movement[];
  movementCounts: MovementCount[];
  devices: Device[];
}

export interface AppData extends LoadedData {
  session: Session;
}
