// Example data shown until the user changes something. Deterministic: no clock or random values.
import type { AppData, Card, Customer, Establishment, Movement, Program, Reward } from "./types";

const BASE = Date.UTC(2026, 8, 1, 13);
const at = (hours: number) => new Date(BASE + hours * 3_600_000).toISOString();

const est = (
  id: string,
  name: string,
  category: string,
  address: string,
  ownerName: string,
  plan: Establishment["plan"],
  subscriptionStatus: Establishment["subscriptionStatus"],
  n: number,
): Establishment => ({
  id,
  name,
  category,
  address,
  ownerName,
  plan,
  subscriptionStatus,
  phone: `(11) 4000-000${n}`,
  email: `contato${n}@exemplo.com.br`,
  active: true,
  createdAt: at(-n * 200),
});

const establishments: Establishment[] = [
  est("est_aurora", "Café Aurora", "Cafeteria", "Rua das Laranjeiras, 120", "Helena Prado", "pro", "ativa", 1),
  est("est_dompedro", "Barbearia Dom Pedro", "Barbearia", "Av. Central, 845", "Pedro Antunes", "essencial", "ativa", 2),
  est("est_trigo", "Padaria Trigo & Mel", "Padaria", "Rua do Mercado, 32", "Sônia Batista", "gratis", "teste", 3),
  est("est_acai", "Açaí da Praça", "Lanchonete", "Praça da Matriz, 5", "Diego Farias", "essencial", "atrasada", 4),
];

const names = [
  "Marina Costa",
  "Rafael Lima",
  "Beatriz Nunes",
  "Thiago Alves",
  "Camila Rocha",
  "João Pedro Souza",
  "Larissa Mendes",
  "Bruno Teixeira",
];
const customers: Customer[] = names.map((name, i) => ({
  id: `cli_${i + 1}`,
  name,
  phone: `(11) 90000-000${i + 1}`,
  email: `${name.split(" ")[0]?.toLowerCase() ?? "cliente"}@exemplo.com.br`,
  active: true,
  createdAt: at(-i * 60 - 100),
}));

const reward = (id: string, establishmentId: string, name: string, description: string): Reward => ({
  id,
  establishmentId,
  name,
  description,
  active: true,
});
const rewards: Reward[] = [
  reward("rec_espresso", "est_aurora", "Café espresso grátis", "Um espresso simples ou duplo."),
  reward("rec_bolo", "est_aurora", "Fatia de bolo", "Qualquer bolo da vitrine."),
  reward("rec_corte", "est_dompedro", "Corte grátis", "Um corte de cabelo tradicional."),
  reward("rec_paodemel", "est_trigo", "Pão de mel artesanal", "Caixa com 4 unidades."),
  reward("rec_acai", "est_acai", "Açaí 300 ml grátis", "Com dois acompanhamentos."),
];

const program = (
  id: string,
  establishmentId: string,
  name: string,
  description: string,
  stampsRequired: number,
  rewardId: string,
  theme: Program["theme"],
): Program => ({ id, establishmentId, name, description, stampsRequired, rewardId, theme, active: true });
const programs: Program[] = [
  program("prg_cafe", "est_aurora", "Clube do Café", "Um selo a cada café.", 10, "rec_espresso", "tinta"),
  program("prg_doce", "est_aurora", "Doce Recompensa", "Um selo a cada sobremesa.", 6, "rec_bolo", "coral"),
  program("prg_corte", "est_dompedro", "Cliente Fiel", "Um selo a cada corte.", 8, "rec_corte", "violeta"),
  program("prg_trigo", "est_trigo", "Cartão Trigo", "Um selo a cada R$ 20 em compras.", 10, "rec_paodemel", "lima"),
  program("prg_acai", "est_acai", "Açaí Lovers", "Um selo a cada açaí.", 5, "rec_acai", "ceu"),
];

// customer number, program id, current stamps, rewards already redeemed
const cardSpecs: [number, string, number, number][] = [
  [1, "prg_cafe", 7, 1],
  [1, "prg_corte", 8, 0],
  [1, "prg_acai", 2, 2],
  [1, "prg_doce", 3, 0],
  [2, "prg_cafe", 10, 0],
  [2, "prg_trigo", 4, 0],
  [3, "prg_cafe", 2, 3],
  [3, "prg_doce", 5, 1],
  [4, "prg_corte", 3, 1],
  [4, "prg_cafe", 9, 0],
  [5, "prg_acai", 5, 1],
  [5, "prg_cafe", 1, 0],
  [6, "prg_trigo", 8, 0],
  [6, "prg_corte", 6, 0],
  [7, "prg_cafe", 4, 2],
  [8, "prg_acai", 1, 0],
];

const cards: Card[] = [];
const movements: Movement[] = [];
cardSpecs.forEach(([customerNumber, programId, stamps, redeemed], i) => {
  const prg = programs.find((p) => p.id === programId);
  if (!prg) return;
  const card: Card = {
    id: `car_${i + 1}`,
    code: `SL-${(1000 + i * 37).toString(16).toUpperCase().padStart(6, "0")}`,
    programId,
    establishmentId: prg.establishmentId,
    customerId: `cli_${customerNumber}`,
    stamps,
    redeemedCount: redeemed,
    createdAt: at(i * 20),
  };
  cards.push(card);
  let n = 0;
  const add = (type: Movement["type"], amount: number, note: string, hours: number) => {
    movements.push({
      id: `mov_${i + 1}_${n++}`,
      cardId: card.id,
      establishmentId: card.establishmentId,
      customerId: card.customerId,
      type,
      amount,
      note,
      createdAt: at(hours),
    });
  };
  add("cartao_emitido", 0, "", i * 20);
  const total = redeemed * prg.stampsRequired + stamps;
  const rewardName = rewards.find((r) => r.id === prg.rewardId)?.name ?? "";
  for (let k = 1; k <= total; k++) {
    add("selo_adicionado", 1, "", i * 20 + k * 25 + i);
    if (k % prg.stampsRequired === 0 && k / prg.stampsRequired <= redeemed) {
      add("recompensa_resgatada", 1, rewardName, i * 20 + k * 25 + i + 1);
    }
  }
});
movements.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export const seedData: AppData = {
  establishments,
  customers,
  rewards,
  programs,
  cards,
  movements,
  session: { customerId: "cli_1", establishmentId: "est_aurora" },
};
