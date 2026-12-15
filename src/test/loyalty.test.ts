import { describe, expect, it } from "vitest";
import { addStamp, issueCard, LoyaltyError, redeemReward, removeStamp } from "@/lib/loyalty";
import { seedData } from "@/lib/seed";

// car_4: Doce Recompensa, 3 of 6 stamps. car_5: Clube do Café, 10 of 10.
const stampsOf = (data: typeof seedData, id: string) => data.cards.find((c) => c.id === id)?.stamps;

describe("selos", () => {
  it("adds one stamp and records the movement", () => {
    const { data } = addStamp(seedData, "car_4");
    expect(stampsOf(data, "car_4")).toBe(4);
    expect(data.movements[0]).toMatchObject({ cardId: "car_4", type: "selo_adicionado" });
  });

  it("refuses a stamp on a full card", () => {
    expect(() => addStamp(seedData, "car_5")).toThrow(LoyaltyError);
  });

  it("removes a stamp only with a reason", () => {
    expect(() => removeStamp(seedData, "car_4", " ")).toThrow(LoyaltyError);
    const { data } = removeStamp(seedData, "car_4", "Lançado por engano");
    expect(stampsOf(data, "car_4")).toBe(2);
    expect(data.movements[0]).toMatchObject({ type: "selo_removido", note: "Lançado por engano" });
  });

  it("never removes below zero", () => {
    let data = seedData;
    for (let i = 0; i < 3; i++) data = removeStamp(data, "car_4", "Ajuste").data;
    expect(() => removeStamp(data, "car_4", "Ajuste")).toThrow(LoyaltyError);
  });
});

describe("recompensas", () => {
  it("redeems only a full card and restarts it", () => {
    expect(() => redeemReward(seedData, "car_4")).toThrow(LoyaltyError);
    const { data, card } = redeemReward(seedData, "car_5");
    expect(card).toMatchObject({ stamps: 0, redeemedCount: 1 });
    expect(data.movements[0]?.type).toBe("recompensa_resgatada");
  });
});

describe("cartões", () => {
  it("gives a customer one card per program", () => {
    expect(() => issueCard(seedData, "prg_cafe", "cli_1")).toThrow(LoyaltyError);
    const { card } = issueCard(seedData, "prg_cafe", "cli_8");
    expect(card).toMatchObject({ customerId: "cli_8", stamps: 0 });
  });
});
