import type { CardTheme, MovementType, PlanId, StaffRole, SubscriptionStatus } from "./types";

export const MIN_STAMPS = 3;
export const MAX_STAMPS = 20;
export const onlyDigits = (value: string) => value.replace(/\D/g, "");

export const STAFF_ROLES: Record<StaffRole, string> = {
  owner: "Responsável",
  manager: "Gerente",
  attendant: "Atendente",
};

export const PLANS: { id: PlanId; name: string; price: number }[] = [
  { id: "gratis", name: "Grátis", price: 0 },
  { id: "essencial", name: "Essencial", price: 49 },
  { id: "pro", name: "Pro", price: 99 },
];

export const SUBSCRIPTION_STATUSES: { id: SubscriptionStatus; name: string; tone: string }[] = [
  { id: "teste", name: "Em teste", tone: "bg-secondary text-secondary-foreground" },
  { id: "ativa", name: "Ativa", tone: "bg-success/15 text-success" },
  { id: "atrasada", name: "Atrasada", tone: "bg-warning/15 text-warning" },
  { id: "cancelada", name: "Cancelada", tone: "bg-destructive/10 text-destructive" },
];

export const THEMES: { id: CardTheme; name: string }[] = [
  { id: "tinta", name: "Tinta" },
  { id: "lima", name: "Lima" },
  { id: "coral", name: "Coral" },
  { id: "ceu", name: "Céu" },
  { id: "violeta", name: "Violeta" },
];

export const MOVEMENT_LABELS: Record<MovementType, string> = {
  cartao_emitido: "Cartão emitido",
  selo_adicionado: "Selo adicionado",
  selo_removido: "Selo removido",
  recompensa_resgatada: "Recompensa resgatada",
};

export const CATEGORIES = [
  "Cafeteria",
  "Padaria",
  "Restaurante",
  "Lanchonete",
  "Barbearia",
  "Salão de beleza",
  "Pet shop",
  "Loja",
  "Outro",
];

export function planOf(id: PlanId) {
  return PLANS.find((p) => p.id === id) ?? { id, name: id, price: 0 };
}

export function statusOf(id: SubscriptionStatus) {
  return SUBSCRIPTION_STATUSES.find((s) => s.id === id) ?? { id, name: id, tone: "" };
}

const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
export const formatMoney = (value: number) => money.format(value);

// Fixed time zone so the server and the browser print the same text.
const dateTime = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});
const dateOnly = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  day: "2-digit",
  month: "short",
  year: "numeric",
});
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
export const formatDate = (iso: string) => dateOnly.format(new Date(iso));
