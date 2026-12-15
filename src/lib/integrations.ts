// Contracts for the planned integrations. Nothing here is connected yet: `providers` is empty,
// and the screens show every integration as planned. To ship one, implement its interface,
// register it in `providers`, and the same screens start offering it.
import type { CardView } from "./selectors";

export type IntegrationId = "apple_wallet" | "google_wallet" | "qr_code" | "nfc";

export interface IntegrationInfo {
  id: IntegrationId;
  name: string;
  description: string;
}

export const INTEGRATIONS: IntegrationInfo[] = [
  { id: "apple_wallet", name: "Apple Wallet", description: "Cartão salvo na carteira do iPhone." },
  { id: "google_wallet", name: "Google Wallet", description: "Cartão salvo na carteira do Android." },
  { id: "qr_code", name: "QR Code", description: "Código lido no balcão para identificar o cartão." },
  { id: "nfc", name: "NFC", description: "Aproximação do celular para ganhar o selo." },
];

/** What any channel needs to know about a card. */
export interface CardPassPayload {
  cardCode: string;
  customerName: string;
  establishmentName: string;
  programName: string;
  rewardName: string;
  stamps: number;
  stampsRequired: number;
}

/** Apple Wallet and Google Wallet: turn a card into a pass the phone can save. */
export interface WalletPassProvider {
  kind: "wallet";
  createPass(payload: CardPassPayload): Promise<{ saveUrl: string }>;
}

/** QR Code and NFC: carry the card code to the counter and back. */
export interface CardIdentifierChannel {
  kind: "identifier";
  encode(cardCode: string): string;
  decode(raw: string): string | null;
}

export type IntegrationProvider = WalletPassProvider | CardIdentifierChannel;

const providers: Partial<Record<IntegrationId, IntegrationProvider>> = {};

export const getIntegration = (id: IntegrationId) => providers[id];
export const isIntegrationAvailable = (id: IntegrationId) => providers[id] !== undefined;

export function buildPassPayload(view: CardView): CardPassPayload {
  return {
    cardCode: view.card.code,
    customerName: view.customer.name,
    establishmentName: view.establishment.name,
    programName: view.program.name,
    rewardName: view.reward.name,
    stamps: view.card.stamps,
    stampsRequired: view.program.stampsRequired,
  };
}
