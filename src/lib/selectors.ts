import type { AppData, Card, Customer, Establishment, Program, Reward } from "./types";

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
  return data.cards.flatMap((card) => {
    const program = data.programs.find((p) => p.id === card.programId);
    const establishment = data.establishments.find((e) => e.id === card.establishmentId);
    const customer = data.customers.find((c) => c.id === card.customerId);
    const reward = program && data.rewards.find((r) => r.id === program.rewardId);
    if (!program || !establishment || !customer || !reward) return [];
    const remaining = Math.max(program.stampsRequired - card.stamps, 0);
    return [{ card, program, establishment, customer, reward, complete: remaining === 0, remaining }];
  });
}

export const currentCustomer = (data: AppData) =>
  data.customers.find((c) => c.id === data.session.customerId);

export const currentEstablishment = (data: AppData) =>
  data.establishments.find((e) => e.id === data.session.establishmentId);

export const countMovements = (data: AppData, type: string, establishmentId?: string) =>
  data.movements.filter(
    (m) => m.type === type && (!establishmentId || m.establishmentId === establishmentId),
  ).length;
