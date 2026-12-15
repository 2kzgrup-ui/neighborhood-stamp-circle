// Business rules of the loyalty platform, as pure functions over AppData.
import type {
  AppData,
  Card,
  CardTheme,
  Customer,
  Establishment,
  MovementType,
  PlanId,
  Program,
  Reward,
  SubscriptionStatus,
} from "./types";

export const MIN_STAMPS = 3;
export const MAX_STAMPS = 20;

export class LoyaltyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LoyaltyError";
  }
}

function fail(message: string): never {
  throw new LoyaltyError(message);
}

const uid = () => crypto.randomUUID().replace(/-/g, "");
const newId = (prefix: string) => `${prefix}_${uid().slice(0, 10)}`;
const newCode = () => `SL-${uid().slice(0, 6).toUpperCase()}`;
const nowIso = () => new Date().toISOString();
export const onlyDigits = (value: string) => value.replace(/\D/g, "");

function log(data: AppData, card: Card, type: MovementType, amount: number, note: string): AppData {
  return {
    ...data,
    movements: [
      {
        id: newId("mov"),
        cardId: card.id,
        establishmentId: card.establishmentId,
        customerId: card.customerId,
        type,
        amount,
        note,
        createdAt: nowIso(),
      },
      ...data.movements,
    ],
  };
}

function cardContext(data: AppData, cardId: string) {
  const card = data.cards.find((c) => c.id === cardId) ?? fail("Cartão não encontrado.");
  const program =
    data.programs.find((p) => p.id === card.programId) ?? fail("Modelo de cartão não encontrado.");
  const establishment =
    data.establishments.find((e) => e.id === card.establishmentId) ??
    fail("Estabelecimento não encontrado.");
  if (!establishment.active) {
    fail("Este estabelecimento está suspenso e não pode movimentar cartões.");
  }
  return { card, program, establishment };
}

const replaceCard = (data: AppData, card: Card): AppData => ({
  ...data,
  cards: data.cards.map((c) => (c.id === card.id ? card : c)),
});

export function findCustomerByPhone(data: AppData, phone: string) {
  const digits = onlyDigits(phone);
  return data.customers.find((c) => onlyDigits(c.phone) === digits);
}

export interface CustomerInput {
  name: string;
  phone: string;
  email: string;
}

export function registerCustomer(data: AppData, input: CustomerInput) {
  const name = input.name.trim();
  if (name.length < 2) fail("Informe o nome do cliente.");
  if (onlyDigits(input.phone).length < 10) fail("Informe um telefone com DDD.");
  if (findCustomerByPhone(data, input.phone)) fail("Já existe um cliente com este telefone.");
  const customer: Customer = {
    id: newId("cli"),
    name,
    phone: input.phone.trim(),
    email: input.email.trim(),
    active: true,
    createdAt: nowIso(),
  };
  return { data: { ...data, customers: [customer, ...data.customers] }, customer };
}

export interface EstablishmentInput {
  name: string;
  category: string;
  address: string;
  phone: string;
  ownerName: string;
  email: string;
}

function checkEstablishment(input: EstablishmentInput) {
  if (input.name.trim().length < 2) fail("Informe o nome do estabelecimento.");
  if (input.ownerName.trim().length < 2) fail("Informe o nome do responsável.");
}

export function registerEstablishment(data: AppData, input: EstablishmentInput) {
  checkEstablishment(input);
  const establishment: Establishment = {
    ...input,
    name: input.name.trim(),
    id: newId("est"),
    plan: "gratis",
    subscriptionStatus: "teste",
    active: true,
    createdAt: nowIso(),
  };
  return { data: { ...data, establishments: [establishment, ...data.establishments] }, establishment };
}

function patchEstablishment(data: AppData, id: string, patch: Partial<Establishment>) {
  if (!data.establishments.some((e) => e.id === id)) fail("Estabelecimento não encontrado.");
  return {
    data: {
      ...data,
      establishments: data.establishments.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    },
  };
}

export function updateEstablishment(data: AppData, id: string, input: EstablishmentInput) {
  checkEstablishment(input);
  return patchEstablishment(data, id, { ...input, name: input.name.trim() });
}

export const setEstablishmentActive = (data: AppData, id: string, active: boolean) =>
  patchEstablishment(data, id, { active });

export const setSubscription = (
  data: AppData,
  id: string,
  patch: { plan?: PlanId; subscriptionStatus?: SubscriptionStatus },
) => patchEstablishment(data, id, patch);

export function setCustomerActive(data: AppData, id: string, active: boolean) {
  return {
    data: { ...data, customers: data.customers.map((c) => (c.id === id ? { ...c, active } : c)) },
  };
}

export function createReward(
  data: AppData,
  input: { establishmentId: string; name: string; description: string },
) {
  if (input.name.trim().length < 2) fail("Informe o nome da recompensa.");
  const reward: Reward = {
    id: newId("rec"),
    establishmentId: input.establishmentId,
    name: input.name.trim(),
    description: input.description.trim(),
    active: true,
  };
  return { data: { ...data, rewards: [reward, ...data.rewards] }, reward };
}

export function setRewardActive(data: AppData, id: string, active: boolean) {
  return { data: { ...data, rewards: data.rewards.map((r) => (r.id === id ? { ...r, active } : r)) } };
}

export interface ProgramInput {
  establishmentId: string;
  name: string;
  description: string;
  stampsRequired: number;
  rewardId: string;
  theme: CardTheme;
}

export function createProgram(data: AppData, input: ProgramInput) {
  if (input.name.trim().length < 2) fail("Informe o nome do cartão.");
  if (
    !Number.isInteger(input.stampsRequired) ||
    input.stampsRequired < MIN_STAMPS ||
    input.stampsRequired > MAX_STAMPS
  ) {
    fail(`O cartão deve ter entre ${MIN_STAMPS} e ${MAX_STAMPS} selos.`);
  }
  const reward = data.rewards.find((r) => r.id === input.rewardId);
  if (!reward || reward.establishmentId !== input.establishmentId) {
    fail("Escolha uma recompensa do seu estabelecimento.");
  }
  const program: Program = {
    ...input,
    name: input.name.trim(),
    description: input.description.trim(),
    id: newId("prg"),
    active: true,
  };
  return { data: { ...data, programs: [program, ...data.programs] }, program };
}

export function setProgramActive(data: AppData, id: string, active: boolean) {
  return {
    data: { ...data, programs: data.programs.map((p) => (p.id === id ? { ...p, active } : p)) },
  };
}

/** A customer holds at most one card per program. */
export function issueCard(data: AppData, programId: string, customerId: string) {
  const program =
    data.programs.find((p) => p.id === programId) ?? fail("Escolha um modelo de cartão.");
  if (!program.active) fail("Este modelo de cartão está pausado.");
  const customer = data.customers.find((c) => c.id === customerId) ?? fail("Cliente não encontrado.");
  if (!customer.active) fail("Este cliente está bloqueado na plataforma.");
  if (data.cards.some((c) => c.programId === programId && c.customerId === customerId)) {
    fail("Este cliente já tem este cartão.");
  }
  const card: Card = {
    id: newId("car"),
    code: newCode(),
    programId,
    establishmentId: program.establishmentId,
    customerId,
    stamps: 0,
    redeemedCount: 0,
    createdAt: nowIso(),
  };
  const next = { ...data, cards: [card, ...data.cards] };
  return { data: log(next, card, "cartao_emitido", 0, ""), card };
}

/** One stamp at a time, never past the number the card needs. */
export function addStamp(data: AppData, cardId: string, note = "") {
  const { card, program } = cardContext(data, cardId);
  if (card.stamps >= program.stampsRequired) {
    fail("Cartão completo. Resgate a recompensa antes de adicionar novos selos.");
  }
  const next = { ...card, stamps: card.stamps + 1 };
  return { data: log(replaceCard(data, next), next, "selo_adicionado", 1, note.trim()), card: next };
}

/** Removing a stamp always records why, and never goes below zero. */
export function removeStamp(data: AppData, cardId: string, reason: string) {
  const { card } = cardContext(data, cardId);
  if (reason.trim().length < 3) fail("Informe o motivo da remoção do selo.");
  if (card.stamps <= 0) fail("Este cartão não tem selos para remover.");
  const next = { ...card, stamps: card.stamps - 1 };
  return { data: log(replaceCard(data, next), next, "selo_removido", 1, reason.trim()), card: next };
}

/** Redeeming needs a full card and starts it again from zero. */
export function redeemReward(data: AppData, cardId: string) {
  const { card, program } = cardContext(data, cardId);
  if (card.stamps < program.stampsRequired) {
    fail("O cartão ainda não tem selos suficientes para o resgate.");
  }
  const reward = data.rewards.find((r) => r.id === program.rewardId);
  const next = { ...card, stamps: 0, redeemedCount: card.redeemedCount + 1 };
  return {
    data: log(replaceCard(data, next), next, "recompensa_resgatada", 1, reward?.name ?? ""),
    card: next,
  };
}
