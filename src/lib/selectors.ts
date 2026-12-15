import type { AppData, Card, Customer, Establishment, MovementType, Program, Reward } from "./types";

export interface CardView {
  card: Card;
  program: Program;
  establishment: Establishment;
  customer: Customer;
  reward: Reward;
  complete: boolean;
  remaining: number;
}

export function cardViews(data: AppData): CardView[] {
  const programs = new Map(data.programs.map((p) => [p.id, p]));
  const establishments = new Map(data.establishments.map((e) => [e.id, e]));
  const customers = new Map(data.customers.map((c) => [c.id, c]));
  const rewards = new Map(data.rewards.map((r) => [r.id, r]));
  return data.cards.flatMap((card) => {
    const program = programs.get(card.programId);
    const establishment = establishments.get(card.establishmentId);
    const customer = customers.get(card.customerId);
    const reward = program && rewards.get(program.rewardId);
    if (!program || !establishment || !customer || !reward) return [];
    const remaining = Math.max(program.stampsRequired - card.stamps, 0);
    return [{ card, program, establishment, customer, reward, complete: remaining === 0, remaining }];
  });
}

export const currentCustomer = (data: AppData) =>
  data.customers.find((c) => c.id === data.session.customerId);

export const currentEstablishment = (data: AppData) =>
  data.establishments.find((e) => e.id === data.session.establishmentId);

/** Establishments where the signed-in user is active staff. */
export function myEstablishments(data: AppData) {
  const ids = new Set(
    data.staff.filter((s) => s.userId === data.user.id && s.active).map((s) => s.establishmentId),
  );
  return data.establishments.filter((e) => ids.has(e.id));
}

export const myRole = (data: AppData, establishmentId: string) =>
  data.staff.find(
    (s) => s.establishmentId === establishmentId && s.userId === data.user.id && s.active,
  )?.role;

export const countMovements = (data: AppData, type: MovementType, establishmentId?: string) =>
  data.movementCounts
    .filter((m) => m.type === type && (!establishmentId || m.establishmentId === establishmentId))
    .reduce((sum, m) => sum + m.total, 0);
