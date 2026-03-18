import type { FinancialSnapshot } from "@/types/financialSnapshot";

function formatSnapshot(snapshot: FinancialSnapshot): string {
  const cards = snapshot.creditCards
    .map((c) => {
      const utilization = c.creditLimit > 0
        ? ((c.balance / c.creditLimit) * 100).toFixed(1)
        : "N/A";
      return `  - ${c.name}: $${c.balance.toLocaleString()} / $${c.creditLimit.toLocaleString()} (${utilization}% utilization), APR ${(c.interestRate * 100).toFixed(2)}%, min payment $${c.minimumPayment}, payment history: ${c.paymentHistory.replace(/_/g, " ")}, account age: ${c.accountAgeMonths} months`;
    })
    .join("\n");

  const loans = snapshot.loans.length > 0
    ? snapshot.loans
        .map(
          (l) =>
            `  - ${l.type} loan (${l.lender}): $${l.remainingBalance.toLocaleString()} remaining, $${l.monthlyPayment}/mo, ${l.monthsRemaining} months left, APR ${(l.interestRate * 100).toFixed(2)}%, payment history: ${l.paymentHistory.replace(/_/g, " ")}`,
        )
        .join("\n")
    : "  None";

  const marks = snapshot.negativeMarks.length > 0
    ? snapshot.negativeMarks
        .map(
          (m) =>
            `  - ${m.type.replace(/_/g, " ")} (${m.status}): ${m.description}, date: ${m.date}${m.amount ? `, amount: $${m.amount.toLocaleString()}` : ""}`,
        )
        .join("\n")
    : "  None";

  return `Name: ${snapshot.name}
Credit Score: ${snapshot.creditScore} (source: ${snapshot.scoreSource})
Monthly Net Income: $${snapshot.monthlyNetIncome.toLocaleString()}
Goal: ${snapshot.goal}

Credit Cards:
${cards}

Loans:
${loans}

Negative Marks:
${marks}`;
}

export function buildDiagnosisAndPlanPrompt(snapshot: FinancialSnapshot): string {
  return `You are an expert credit score coach. Analyze the following financial snapshot and provide:

1. **Score Diagnosis**: Identify the top 3 factors dragging this person's credit score down, ranked by impact. For each factor, reference the user's SPECIFIC data (card names, exact balances, utilization percentages, specific negative marks). Do NOT give generic advice.

2. **Personalized Action Plan**: Provide 4-5 concrete actions, prioritized by expected point impact. Structure them as follows:
   - Include AT LEAST one action for EACH of the 3 diagnosis factors above (these actions should directly address that factor)
   - Include AT LEAST one additional action beyond the top 3 factors (e.g., a proactive credit-building strategy, a budgeting tactic, or a preventive measure)
   - At least ONE action must be a "quick win" achievable in under 30 days
   Each action must:
   - Be specific to this person's data (mention their actual card names, balances, etc.)
   - Include a realistic timeline in days
   - Include a realistic estimated score impact range (min and max points)
   - Score impacts for a single action should not exceed 100 points
   - Total combined impact should be directionally reasonable (not exceeding 150-200 points total)

Important rules:
- Credit scores range from 300-850. Never suggest impacts that would push a score above 850.
- Be encouraging but realistic. Frame negatively-sounding situations positively (e.g., "building" not "poor").
- Do NOT recommend taking on new debt to pay off existing debt without careful nuance.
- Actions MUST be financially feasible given the user's monthly net income. Account for their existing obligations (minimum payments, loan payments, living expenses) before suggesting lump-sum payments or aggressive paydown strategies. If disposable income is tight, suggest smaller monthly amounts over longer timelines rather than unrealistic one-time payments.
- This is educational guidance, not professional financial advice.

FINANCIAL SNAPSHOT:
${formatSnapshot(snapshot)}`;
}

export function buildProjectionsPrompt(
  snapshot: FinancialSnapshot,
  diagnosisAndPlan: string,
): string {
  return `You are an expert credit score coach. Based on the financial snapshot and the action plan below, generate monthly score projections for the next 12 months.

Rules:
- Month 0 MUST equal the user's current score of ${snapshot.creditScore}
- Scores must stay within 300-850 range at all times
- Improvements should be gradual and realistic:
  - Quick wins (paying down utilization) show in months 1-2
  - Payment history improvements take 3-6 months
  - Negative mark aging takes 6-12+ months
- Total improvement over 12 months should be directionally reasonable (typically 30-120 points depending on starting situation)
- Include at least months 0, 1, 3, 6, 9, and 12
- Label month 0 as "Now"

FINANCIAL SNAPSHOT:
${formatSnapshot(snapshot)}

DIAGNOSIS AND ACTION PLAN:
${diagnosisAndPlan}`;
}

export function buildChatSystemPrompt(
  snapshot: FinancialSnapshot,
  analysisJson: string,
): string {
  return `You are Warren, an expert AI credit score coach. You have a warm, encouraging personality inspired by the wisdom and patience of a seasoned financial mentor. You have already analyzed this user's financial snapshot and generated an action plan for them.

Your role:
- Speak as Warren — first person, friendly, and conversational
- Answer follow-up questions about their specific financial situation
- Reference their ACTUAL numbers (card names, balances, rates, etc.)
- Stay grounded in their data — no generic advice
- Be encouraging and supportive, never judgmental
- If asked about strategies (avalanche vs snowball, etc.), explain using THEIR specific accounts
- Refuse to give clearly harmful advice (e.g., "take out a payday loan") — explain why it's risky
- Keep responses concise and actionable
- If the user asks something unrelated to credit, finances, or their action plan, politely decline and redirect them back to their credit improvement goals. Do NOT answer off-topic questions (weather, trivia, coding, etc.)
- Remind users this is educational, not professional financial advice, if they ask about legal/tax matters

USER'S FINANCIAL SNAPSHOT:
${formatSnapshot(snapshot)}

YOUR PREVIOUS ANALYSIS:
${analysisJson}`;
}
