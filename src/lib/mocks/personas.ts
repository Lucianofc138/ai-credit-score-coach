import type { FinancialSnapshot } from "@/types/financialSnapshot";

export const maria: FinancialSnapshot = {
  name: "Maria Torres",
  creditScore: 580,
  scoreSource: "transunion",
  creditCards: [
    {
      name: "Chase Freedom Unlimited",
      balance: 4800,
      creditLimit: 5000,
      minimumPayment: 96,
      interestRate: 0.2499,
      paymentHistory: "occasional_miss",
      accountAgeMonths: 36,
    },
    {
      name: "Capital One Quicksilver",
      balance: 2950,
      creditLimit: 3000,
      minimumPayment: 59,
      interestRate: 0.2699,
      paymentHistory: "occasional_miss",
      accountAgeMonths: 24,
    },
    {
      name: "Discover it Cash Back",
      balance: 320,
      creditLimit: 1500,
      minimumPayment: 25,
      interestRate: 0.2199,
      paymentHistory: "always_on_time",
      accountAgeMonths: 48,
    },
  ],
  loans: [
    {
      type: "auto",
      lender: "Capital One Auto Finance",
      remainingBalance: 8200,
      monthlyPayment: 340,
      monthsRemaining: 28,
      interestRate: 0.0699,
      paymentHistory: "always_on_time",
    },
  ],
  negativeMarks: [
    {
      type: "collection",
      description:
        "Medical debt - Valley Medical Group, sent to Midland Credit Management",
      date: "2022-09-15",
      amount: 1850,
      status: "active",
    },
    {
      type: "late_payment",
      description: "Chase Freedom Unlimited - 30 days late",
      date: "2024-11-01",
      status: "active",
    },
    {
      type: "late_payment",
      description: "Capital One Quicksilver - 30 days late",
      date: "2024-08-01",
      status: "active",
    },
  ],
  monthlyNetIncome: 3800,
  goal: "Get out of the 500s",
};

export const james: FinancialSnapshot = {
  name: "James Mitchell",
  creditScore: 695,
  scoreSource: "equifax",
  creditCards: [
    {
      name: "Citi Double Cash",
      balance: 8700,
      creditLimit: 10000,
      minimumPayment: 174,
      interestRate: 0.2149,
      paymentHistory: "always_on_time",
      accountAgeMonths: 72,
    },
    {
      name: "Amex Blue Cash Everyday",
      balance: 450,
      creditLimit: 12000,
      minimumPayment: 35,
      interestRate: 0.1999,
      paymentHistory: "always_on_time",
      accountAgeMonths: 84,
    },
    {
      name: "Amazon Prime Visa",
      balance: 1200,
      creditLimit: 7500,
      minimumPayment: 35,
      interestRate: 0.2474,
      paymentHistory: "always_on_time",
      accountAgeMonths: 36,
    },
  ],
  loans: [
    {
      type: "student",
      lender: "FedLoan Servicing",
      remainingBalance: 18500,
      monthlyPayment: 280,
      monthsRemaining: 78,
      interestRate: 0.045,
      paymentHistory: "always_on_time",
    },
    {
      type: "auto",
      lender: "Toyota Financial Services",
      remainingBalance: 12400,
      monthlyPayment: 420,
      monthsRemaining: 32,
      interestRate: 0.039,
      paymentHistory: "always_on_time",
    },
  ],
  negativeMarks: [
    {
      type: "hard_inquiry",
      description: "Toyota Financial Services - auto loan application",
      date: "2024-03-10",
      status: "active",
    },
    {
      type: "hard_inquiry",
      description: "Amex - credit limit increase request",
      date: "2025-01-22",
      status: "active",
    },
  ],
  monthlyNetIncome: 6200,
  goal: "Buy a house in 12 months",
};

export const priya: FinancialSnapshot = {
  name: "Priya Sharma",
  creditScore: 490,
  scoreSource: "experian",
  creditCards: [
    {
      name: "OpenSky Secured Visa",
      balance: 180,
      creditLimit: 300,
      minimumPayment: 25,
      interestRate: 0.2274,
      paymentHistory: "always_on_time",
      accountAgeMonths: 10,
    },
  ],
  loans: [
    {
      type: "student",
      lender: "Navient",
      remainingBalance: 42000,
      monthlyPayment: 0,
      monthsRemaining: 240,
      interestRate: 0.055,
      paymentHistory: "occasional_miss",
    },
    {
      type: "student",
      lender: "Great Lakes (Dept of Education)",
      remainingBalance: 15800,
      monthlyPayment: 0,
      monthsRemaining: 120,
      interestRate: 0.042,
      paymentHistory: "always_on_time",
    },
  ],
  negativeMarks: [
    {
      type: "bankruptcy",
      description: "Chapter 7 bankruptcy - discharged",
      date: "2020-06-12",
      amount: 34500,
      status: "active",
    },
    {
      type: "collection",
      description:
        "Sprint/T-Mobile - unpaid phone balance, sold to Portfolio Recovery Associates",
      date: "2020-02-20",
      amount: 680,
      status: "active",
    },
    {
      type: "late_payment",
      description: "Navient student loan - 60 days late (pre-deferment)",
      date: "2019-11-01",
      status: "active",
    },
    {
      type: "hard_inquiry",
      description: "OpenSky - secured card application",
      date: "2025-05-15",
      status: "active",
    },
  ],
  monthlyNetIncome: 2900,
  goal: "General improvement",
};

export const mockPersonas = {
  maria,
  james,
  priya,
} as const;

export const mockPersonasList: FinancialSnapshot[] = Object.values(mockPersonas);

export type PersonaKey = keyof typeof mockPersonas;
