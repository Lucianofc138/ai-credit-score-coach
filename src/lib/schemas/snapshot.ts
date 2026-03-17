import { z } from "zod";

export const paymentHistorySchema = z.enum([
  "always_on_time",
  "occasional_miss",
  "frequent_miss",
]);

export const scoreSourceSchema = z.enum([
  "transunion",
  "equifax",
  "experian",
  "unknown",
]);

export const negativeMarkTypeSchema = z.enum([
  "late_payment",
  "collection",
  "bankruptcy",
  "hard_inquiry",
]);

export const negativeMarkStatusSchema = z.enum([
  "active",
  "resolved",
  "in_dispute",
]);

export const loanTypeSchema = z.enum([
  "auto",
  "student",
  "personal",
  "mortgage",
]);

export const creditCardSchema = z.object({
  name: z.string().min(1, "Card name is required"),
  balance: z.number().min(0, "Balance cannot be negative"),
  creditLimit: z.number().min(1, "Credit limit must be at least $1"),
  minimumPayment: z.number().min(0, "Minimum payment cannot be negative"),
  interestRate: z.number().min(0).max(1, "Interest rate must be between 0 and 1"),
  paymentHistory: paymentHistorySchema,
  accountAgeMonths: z.number().int().min(0, "Account age cannot be negative"),
});

export const loanSchema = z.object({
  type: loanTypeSchema,
  lender: z.string().min(1, "Lender name is required"),
  remainingBalance: z.number().min(0, "Balance cannot be negative"),
  monthlyPayment: z.number().min(0, "Payment cannot be negative"),
  monthsRemaining: z.number().int().min(0, "Months remaining cannot be negative"),
  interestRate: z.number().min(0).max(1, "Interest rate must be between 0 and 1"),
  paymentHistory: paymentHistorySchema,
});

export const negativeMarkSchema = z.object({
  type: negativeMarkTypeSchema,
  description: z.string().min(1, "Description is required"),
  date: z.string().min(1, "Date is required"),
  amount: z.number().min(0).optional(),
  status: negativeMarkStatusSchema,
});

export const financialSnapshotSchema = z.object({
  name: z.string().min(1, "Name is required"),
  creditScore: z
    .number()
    .int()
    .min(300, "Credit score must be at least 300")
    .max(850, "Credit score cannot exceed 850"),
  scoreSource: scoreSourceSchema,
  creditCards: z
    .array(creditCardSchema)
    .min(1, "At least one credit card is required")
    .max(5, "Maximum 5 credit cards"),
  loans: z.array(loanSchema).max(3, "Maximum 3 loans"),
  negativeMarks: z.array(negativeMarkSchema).max(5, "Maximum 5 negative marks"),
  monthlyNetIncome: z
    .number()
    .min(0, "Monthly income cannot be negative"),
  goal: z.string().min(1, "Goal is required"),
});

export type FinancialSnapshotInput = z.infer<typeof financialSnapshotSchema>;
