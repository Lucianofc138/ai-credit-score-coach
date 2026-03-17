import { describe, it, expect } from "vitest";
import { financialSnapshotSchema } from "@/lib/schemas/snapshot";
import { maria, james, priya } from "@/lib/mocks/personas";

describe("Financial snapshot form validation", () => {
  it("accepts Maria's persona data", () => {
    const result = financialSnapshotSchema.safeParse(maria);
    expect(result.success).toBe(true);
  });

  it("accepts James's persona data", () => {
    const result = financialSnapshotSchema.safeParse(james);
    expect(result.success).toBe(true);
  });

  it("accepts Priya's persona data", () => {
    const result = financialSnapshotSchema.safeParse(priya);
    expect(result.success).toBe(true);
  });

  it("rejects credit score above 850", () => {
    const result = financialSnapshotSchema.safeParse({
      ...maria,
      creditScore: 900,
    });
    expect(result.success).toBe(false);
  });

  it("rejects credit score below 300", () => {
    const result = financialSnapshotSchema.safeParse({
      ...maria,
      creditScore: 200,
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative monthly income", () => {
    const result = financialSnapshotSchema.safeParse({
      ...maria,
      monthlyNetIncome: -500,
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty name", () => {
    const result = financialSnapshotSchema.safeParse({
      ...maria,
      name: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects zero credit cards", () => {
    const result = financialSnapshotSchema.safeParse({
      ...maria,
      creditCards: [],
    });
    expect(result.success).toBe(false);
  });

  it("rejects more than 5 credit cards", () => {
    const result = financialSnapshotSchema.safeParse({
      ...maria,
      creditCards: Array(6).fill(maria.creditCards[0]),
    });
    expect(result.success).toBe(false);
  });

  it("rejects more than 3 loans", () => {
    const result = financialSnapshotSchema.safeParse({
      ...james,
      loans: Array(4).fill(james.loans[0]),
    });
    expect(result.success).toBe(false);
  });

  it("rejects more than 5 negative marks", () => {
    const result = financialSnapshotSchema.safeParse({
      ...maria,
      negativeMarks: Array(6).fill(maria.negativeMarks[0]),
    });
    expect(result.success).toBe(false);
  });

  it("accepts zero loans", () => {
    const result = financialSnapshotSchema.safeParse({
      ...maria,
      loans: [],
    });
    expect(result.success).toBe(true);
  });

  it("accepts zero negative marks", () => {
    const result = financialSnapshotSchema.safeParse({
      ...maria,
      negativeMarks: [],
    });
    expect(result.success).toBe(true);
  });

  it("rejects negative card balance", () => {
    const result = financialSnapshotSchema.safeParse({
      ...maria,
      creditCards: [{ ...maria.creditCards[0], balance: -100 }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects interest rate above 1", () => {
    const result = financialSnapshotSchema.safeParse({
      ...maria,
      creditCards: [{ ...maria.creditCards[0], interestRate: 24.99 }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid score source", () => {
    const result = financialSnapshotSchema.safeParse({
      ...maria,
      scoreSource: "fico",
    });
    expect(result.success).toBe(false);
  });
});
