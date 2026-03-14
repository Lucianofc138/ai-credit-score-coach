"use client";

import { usePersonas } from "@/lib/context/personasContext";

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const pctFormatter = new Intl.NumberFormat("en-US", {
  style: "percent",
  maximumFractionDigits: 2,
});

function toLabel(value: string) {
  return value.replaceAll("_", " ");
}

function calculateUtilization(balance: number, limit: number) {
  if (limit === 0) {
    return 0;
  }

  return balance / limit;
}

export default function HomePage() {
  const { personas } = usePersonas();

  return (
    <main>
      <h1>Mock Personas</h1>
      <p>Credit Score Coach sample users for product and feature testing.</p>

      <section
        aria-label="Mock personas list"
        style={{
          display: "grid",
          gap: "1rem",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          marginTop: "1.5rem",
        }}
      >
        {personas.map((persona) => {
          const totalCardBalance = persona.creditCards.reduce(
            (sum, card) => sum + card.balance,
            0,
          );
          const totalCardLimit = persona.creditCards.reduce(
            (sum, card) => sum + card.creditLimit,
            0,
          );
          const utilization = calculateUtilization(totalCardBalance, totalCardLimit);
          const totalLoanBalance = persona.loans.reduce(
            (sum, loan) => sum + loan.remainingBalance,
            0,
          );

          return (
            <article
            key={persona.name}
            style={{
              border: "1px solid #d4d4d8",
              borderRadius: "12px",
              padding: "1rem",
              background: "#fafafa",
            }}
          >
            <h2 style={{ margin: 0 }}>{persona.name}</h2>
            <p style={{ marginTop: "0.25rem" }}>
              <strong>Goal:</strong> {persona.goal}
            </p>
            <p>
              <strong>Credit score:</strong> {persona.creditScore}
            </p>
            <p>
              <strong>Score source:</strong> {persona.scoreSource}
            </p>
            <p>
              <strong>Monthly net income:</strong>{" "}
              {usdFormatter.format(persona.monthlyNetIncome)}
            </p>
            <p>
              <strong>Total card utilization:</strong> {pctFormatter.format(utilization)}
            </p>
            <p>
              <strong>Total loan balance:</strong> {usdFormatter.format(totalLoanBalance)}
            </p>

            <p style={{ marginBottom: "0.25rem" }}>
              <strong>Credit cards</strong>
            </p>
            <ul style={{ marginTop: 0 }}>
              {persona.creditCards.map((card) => (
                <li key={card.name}>
                  {card.name}: {usdFormatter.format(card.balance)} /{" "}
                  {usdFormatter.format(card.creditLimit)} ({pctFormatter.format(calculateUtilization(card.balance, card.creditLimit))},{" "}
                  APR {pctFormatter.format(card.interestRate)},{" "}
                  {toLabel(card.paymentHistory)})
                </li>
              ))}
            </ul>

            <p style={{ marginBottom: "0.25rem" }}>
              <strong>Loans</strong>
            </p>
            <ul style={{ marginTop: 0 }}>
              {persona.loans.map((loan) => (
                <li key={`${loan.type}-${loan.lender}`}>
                  {toLabel(loan.type)} - {loan.lender}:{" "}
                  {usdFormatter.format(loan.remainingBalance)} remaining,{" "}
                  {usdFormatter.format(loan.monthlyPayment)}/mo,{" "}
                  {loan.monthsRemaining} months left, APR{" "}
                  {pctFormatter.format(loan.interestRate)}
                </li>
              ))}
            </ul>

            <p style={{ marginBottom: "0.25rem" }}>
              <strong>Negative marks</strong>
            </p>
            <ul style={{ marginTop: 0 }}>
              {persona.negativeMarks.map((mark) => (
                <li key={`${mark.type}-${mark.date}-${mark.description}`}>
                  {toLabel(mark.type)} ({mark.status}) - {mark.description} on{" "}
                  {mark.date}
                  {typeof mark.amount === "number"
                    ? `, amount ${usdFormatter.format(mark.amount)}`
                    : ""}
                </li>
              ))}
            </ul>
          </article>
          );
        })}
      </section>
    </main>
  );
}
