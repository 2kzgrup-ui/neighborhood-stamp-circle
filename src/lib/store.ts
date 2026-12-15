// The only module that reads or writes saved data. Reads load what row-level security lets the
// signed-in user see; every write is a database function that validates the rule on the server.
import type { PostgrestError } from "@supabase/supabase-js";
import { queryOptions, useSuspenseQuery, type QueryClient } from "@tanstack/react-query";
import { useMemo, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type {
  AppData,
  CardTheme,
  EstablishmentInput,
  LoadedData,
  PlanId,
  StaffRole,
  SubscriptionStatus,
} from "./types";

const PAGE = 1000;
const MAX_ROWS = 20000;
const RECENT_MOVEMENTS = 300;

type Result<T> = { data: T | null; error: PostgrestError | null };

/** A refusal from a server rule, with the message meant for the user. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly userFacing: boolean,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function unwrap<T>(request: PromiseLike<Result<T>>): Promise<T> {
  const { data, error } = await request;
  // P0001 is what the database functions raise for a broken rule; anything else is unexpected.
  if (error) throw new ApiError(error.message, error.code === "P0001");
  return data as T;
}

async function pages<T>(page: (from: number, to: number) => PromiseLike<Result<T[]>>) {
  const rows: T[] = [];
  while (rows.length < MAX_ROWS) {
    const batch = await unwrap(page(rows.length, rows.length + PAGE - 1));
    rows.push(...batch);
    if (batch.length < PAGE) break;
  }
  return rows;
}

async function loadAppData(): Promise<LoadedData> {
  const { data: auth, error } = await supabase.auth.getUser();
  if (error || !auth.user) throw new Error("Sessão expirada.");
  const user = auth.user;

  const [
    profile,
    roles,
    establishments,
    subscriptions,
    customers,
    staff,
    rewards,
    programs,
    cards,
    movements,
    counts,
    devices,
  ] = await Promise.all([
    unwrap(supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle()),
    unwrap(supabase.from("user_roles").select("role").eq("user_id", user.id)),
    pages((a, b) => supabase.from("establishments").select("*").order("created_at", { ascending: false }).order("id").range(a, b)),
    pages((a, b) => supabase.from("subscriptions").select("*").order("establishment_id").range(a, b)),
    pages((a, b) => supabase.from("customers").select("*").order("created_at", { ascending: false }).order("id").range(a, b)),
    pages((a, b) => supabase.from("staff_members").select("*").order("created_at").order("id").range(a, b)),
    pages((a, b) => supabase.from("rewards").select("*").order("created_at", { ascending: false }).order("id").range(a, b)),
    pages((a, b) => supabase.from("loyalty_programs").select("*").order("created_at", { ascending: false }).order("id").range(a, b)),
    pages((a, b) => supabase.from("loyalty_cards").select("*").order("created_at", { ascending: false }).order("id").range(a, b)),
    unwrap(supabase.from("movements").select("*").order("created_at", { ascending: false }).order("id").limit(RECENT_MOVEMENTS)),
    unwrap(supabase.rpc("movement_counts")),
    unwrap(supabase.from("devices").select("*").eq("user_id", user.id).order("last_seen_at", { ascending: false })),
  ]);

  const subscriptionOf = new Map(subscriptions.map((s) => [s.establishment_id, s]));
  return {
    user: { id: user.id, email: user.email ?? "", name: profile?.full_name ?? "" },
    isAdmin: roles.some((r) => r.role === "admin"),
    establishments: establishments.map((e) => ({
      id: e.id,
      name: e.name,
      category: e.category,
      address: e.address,
      phone: e.phone,
      ownerName: e.owner_name,
      email: e.email,
      plan: subscriptionOf.get(e.id)?.plan ?? "gratis",
      subscriptionStatus: subscriptionOf.get(e.id)?.status ?? "teste",
      active: e.active,
      createdAt: e.created_at,
    })),
    customers: customers.map((c) => ({
      id: c.id,
      userId: c.user_id,
      name: c.name,
      phone: c.phone,
      email: c.email,
      active: c.active,
      createdAt: c.created_at,
    })),
    staff: staff.map((s) => ({
      id: s.id,
      establishmentId: s.establishment_id,
      userId: s.user_id,
      role: s.role,
      displayName: s.display_name,
      email: s.email,
      active: s.active,
    })),
    rewards: rewards.map((r) => ({
      id: r.id,
      establishmentId: r.establishment_id,
      name: r.name,
      description: r.description,
      active: r.active,
    })),
    programs: programs.map((p) => ({
      id: p.id,
      establishmentId: p.establishment_id,
      name: p.name,
      description: p.description,
      stampsRequired: p.stamps_required,
      rewardId: p.reward_id,
      theme: p.theme as CardTheme,
      active: p.active,
    })),
    cards: cards.map((c) => ({
      id: c.id,
      code: c.public_code,
      walletSerial: c.wallet_serial,
      programId: c.program_id,
      establishmentId: c.establishment_id,
      customerId: c.customer_id,
      stamps: c.stamps,
      redeemedCount: c.redeemed_count,
      createdAt: c.created_at,
    })),
    movements: movements.map((m) => ({
      id: m.id,
      cardId: m.card_id,
      establishmentId: m.establishment_id,
      customerId: m.customer_id,
      type: m.type,
      amount: m.amount,
      note: m.note,
      createdAt: m.created_at,
    })),
    movementCounts: counts.map((c) => ({
      establishmentId: c.establishment_id,
      type: c.type,
      total: Number(c.total),
    })),
    devices: devices.map((d) => ({
      id: d.id,
      deviceKey: d.device_key,
      label: d.label,
      platform: d.platform,
      lastSeenAt: d.last_seen_at,
    })),
  };
}

export const appDataOptions = queryOptions({
  queryKey: ["app-data"],
  queryFn: loadAppData,
  staleTime: 30_000,
});

// Which of the user's establishments is open: a display preference, kept in this browser.
const SELECTED_KEY = "selly:estabelecimento";
let selected: string | null | undefined;
const selectionListeners = new Set<() => void>();

function readSelected() {
  if (selected === undefined) {
    try {
      selected = window.localStorage.getItem(SELECTED_KEY);
    } catch {
      selected = null;
    }
  }
  return selected;
}

export function selectEstablishment(id: string) {
  selected = id;
  try {
    window.localStorage.setItem(SELECTED_KEY, id);
  } catch {
    // Storage blocked: the choice still holds for this visit.
  }
  selectionListeners.forEach((listener) => listener());
}

const subscribeSelection = (listener: () => void) => {
  selectionListeners.add(listener);
  return () => {
    selectionListeners.delete(listener);
  };
};

/** Data for the signed-in user. Only used under routes whose loader ensured appDataOptions. */
export function useAppData(): AppData {
  const { data } = useSuspenseQuery(appDataOptions);
  const selectedId = useSyncExternalStore(subscribeSelection, readSelected, () => null);
  return useMemo(() => {
    const mine = data.staff
      .filter((s) => s.userId === data.user.id && s.active)
      .map((s) => s.establishmentId);
    return {
      ...data,
      session: {
        customerId: data.customers.find((c) => c.userId === data.user.id)?.id ?? null,
        establishmentId: selectedId && mine.includes(selectedId) ? selectedId : (mine[0] ?? null),
      },
    };
  }, [data, selectedId]);
}

let client: QueryClient | null = null;
export function bindQueryClient(queryClient: QueryClient) {
  client = queryClient;
}

/** Runs a server operation from the screen, refreshes the data and tells the user how it went. */
export async function attempt(action: () => Promise<unknown>, success?: string) {
  try {
    await action();
    await client?.invalidateQueries({ queryKey: appDataOptions.queryKey });
    if (success) toast.success(success);
    return true;
  } catch (error) {
    if (!(error instanceof ApiError && error.userFacing)) console.error(error);
    toast.error(
      error instanceof ApiError && error.userFacing
        ? error.message
        : "Não foi possível concluir a ação. Tente de novo.",
    );
    return false;
  }
}

const DEVICE_KEY = "selly:dispositivo";

export function currentDeviceKey() {
  try {
    let key = window.localStorage.getItem(DEVICE_KEY);
    if (!key) {
      key = crypto.randomUUID();
      window.localStorage.setItem(DEVICE_KEY, key);
    }
    return key;
  } catch {
    return null;
  }
}

function deviceLabel(userAgent: string) {
  const browser = /Edg\//.test(userAgent)
    ? "Edge"
    : /Chrome\//.test(userAgent)
      ? "Chrome"
      : /Firefox\//.test(userAgent)
        ? "Firefox"
        : /Safari\//.test(userAgent)
          ? "Safari"
          : "Navegador";
  const system = /iPhone|iPad/.test(userAgent)
    ? "iPhone/iPad"
    : /Android/.test(userAgent)
      ? "Android"
      : /Windows/.test(userAgent)
        ? "Windows"
        : /Mac OS/.test(userAgent)
          ? "Mac"
          : /Linux/.test(userAgent)
            ? "Linux"
            : "dispositivo";
  return `${browser} em ${system}`;
}

/** Every write the app can make. Each one is checked again by the database before it happens. */
export const api = {
  ensureCustomer: (name: string, phone: string) =>
    unwrap(supabase.rpc("ensure_customer", { p_name: name, p_phone: phone })),
  claimCard: (code: string) => unwrap(supabase.rpc("claim_card", { p_code: code })),

  createEstablishment: (input: EstablishmentInput) =>
    unwrap(
      supabase.rpc("create_establishment", {
        p_name: input.name,
        p_category: input.category,
        p_address: input.address,
        p_phone: input.phone,
        p_owner_name: input.ownerName,
        p_email: input.email,
      }),
    ),
  updateEstablishment: (id: string, input: EstablishmentInput) =>
    unwrap(
      supabase.rpc("update_establishment", {
        p_id: id,
        p_name: input.name,
        p_category: input.category,
        p_address: input.address,
        p_phone: input.phone,
        p_owner_name: input.ownerName,
        p_email: input.email,
      }),
    ),
  addStaff: (establishmentId: string, email: string, role: StaffRole) =>
    unwrap(supabase.rpc("add_staff", { p_establishment: establishmentId, p_email: email, p_role: role })),
  setStaffActive: (staffId: string, active: boolean) =>
    unwrap(supabase.rpc("set_staff_active", { p_staff: staffId, p_active: active })),

  createReward: (establishmentId: string, name: string, description: string) =>
    unwrap(
      supabase.rpc("create_reward", {
        p_establishment: establishmentId,
        p_name: name,
        p_description: description,
      }),
    ),
  setRewardActive: (rewardId: string, active: boolean) =>
    unwrap(supabase.rpc("set_reward_active", { p_reward: rewardId, p_active: active })),
  createProgram: (input: {
    establishmentId: string;
    name: string;
    description: string;
    stampsRequired: number;
    rewardId: string;
    theme: CardTheme;
  }) =>
    unwrap(
      supabase.rpc("create_program", {
        p_establishment: input.establishmentId,
        p_name: input.name,
        p_description: input.description,
        p_stamps_required: input.stampsRequired,
        p_reward: input.rewardId,
        p_theme: input.theme,
      }),
    ),
  setProgramActive: (programId: string, active: boolean) =>
    unwrap(supabase.rpc("set_program_active", { p_program: programId, p_active: active })),

  registerCustomerInStore: (programId: string, name: string, phone: string, email: string) =>
    unwrap(
      supabase.rpc("register_customer_in_store", {
        p_program: programId,
        p_name: name,
        p_phone: phone,
        p_email: email,
      }),
    ),
  issueCard: (programId: string, customerId: string) =>
    unwrap(supabase.rpc("issue_card", { p_program: programId, p_customer: customerId })),
  addStamp: (cardId: string) => unwrap(supabase.rpc("add_stamp", { p_card: cardId })),
  removeStamp: (cardId: string, reason: string) =>
    unwrap(supabase.rpc("remove_stamp", { p_card: cardId, p_reason: reason })),
  redeemReward: (cardId: string) => unwrap(supabase.rpc("redeem_reward", { p_card: cardId })),

  adminSetEstablishmentActive: (id: string, active: boolean) =>
    unwrap(supabase.rpc("admin_set_establishment_active", { p_id: id, p_active: active })),
  adminSetCustomerActive: (id: string, active: boolean) =>
    unwrap(supabase.rpc("admin_set_customer_active", { p_id: id, p_active: active })),
  adminSetSubscription: (id: string, plan: PlanId, status: SubscriptionStatus) =>
    unwrap(supabase.rpc("admin_set_subscription", { p_id: id, p_plan: plan, p_status: status })),

  registerThisDevice: async () => {
    const key = currentDeviceKey();
    if (!key) return;
    await unwrap(
      supabase.rpc("register_device", {
        p_device_key: key,
        p_platform: "web",
        p_label: deviceLabel(navigator.userAgent),
        p_user_agent: navigator.userAgent,
      }),
    );
  },
  removeDevice: (id: string) => unwrap(supabase.rpc("remove_device", { p_id: id })),
};
