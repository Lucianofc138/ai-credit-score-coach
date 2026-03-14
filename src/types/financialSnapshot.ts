export type PaymentHistory =
  | "always_on_time"
  | "occasional_miss"
  | "frequent_miss";

export type ScoreSource = "transunion" | "equifax" | "experian" | "unknown";

export type NegativeMarkType =
  | "late_payment"
  | "collection"
  | "bankruptcy"
  | "hard_inquiry";

export type NegativeMarkStatus = "active" | "resolved" | "in_dispute";

export interface CreditCard {
  name: string;
  balance: number;
  creditLimit: number;
  minimumPayment: number;
  interestRate: number;
  paymentHistory: PaymentHistory;
  accountAgeMonths: number;
}

export interface Loan {
  type: "auto" | "student" | "personal" | "mortgage";
  lender: string;
  remainingBalance: number;
  monthlyPayment: number;
  monthsRemaining: number;
  interestRate: number;
  paymentHistory: PaymentHistory;
}

export interface NegativeMark {
  type: NegativeMarkType;
  description: string;
  date: string;
  amount?: number;
  status: NegativeMarkStatus;
}

export interface FinancialSnapshot {
  name: string;
  creditScore: number;
  scoreSource: ScoreSource;
  creditCards: CreditCard[];
  loans: Loan[];
  negativeMarks: NegativeMark[];
  monthlyNetIncome: number;
  goal: string;
}
