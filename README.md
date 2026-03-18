# AI Credit Score Coach

A prototype that takes a user's financial snapshot and delivers a personalized, prioritized action plan using AI. Users enter their credit profile (or pick a mock persona), receive an AI-generated diagnosis with concrete actions, and can chat with "Warren" — an AI credit coach — for follow-up guidance.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19
- **Language:** TypeScript 5.9 (strict mode)
- **LLM:** OpenAI gpt-4o via Vercel AI SDK (`ai` + `@ai-sdk/openai`)
- **Validation:** Zod schemas for both input and LLM output
- **UI:** Tailwind CSS 4 + HeroUI
- **Testing:** Vitest
- **Package Manager:** pnpm

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (`npm install -g pnpm`)
- An OpenAI API key

### Setup

```bash
# Install dependencies
pnpm install

# Configure environment
cp .env.example .env.local
# Edit .env.local and add your OpenAI API key:
# OPENAI_API_KEY=sk-...

# Start dev server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Commands

| Command | Description |
|---|---|
| `pnpm dev` | Start dev server |
| `pnpm build` | Production build |
| `pnpm start` | Run production server |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | TypeScript type checking |
| `pnpm test` | Run tests |
| `pnpm test:watch` | Run tests in watch mode |

## Architecture

### User Flow

```
Landing Page → Intake Wizard → AI Analysis (loading) → Dashboard
                                                         ├── Diagnosis
                                                         ├── Action Plan
                                                         ├── Score Projections
                                                         └── AI Coach Chat
```

### Project Structure

```
src/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── intake/page.tsx          # Multi-step wizard form
│   ├── dashboard/page.tsx       # Results dashboard (tabs + chat)
│   ├── api/
│   │   ├── analyze/route.ts     # POST — diagnosis + plan + projections
│   │   └── chat/route.ts        # POST — streaming chat
│   ├── providers.tsx            # Theme, UI, and context providers
│   └── layout.tsx               # Root layout
├── components/
│   ├── wizard/                  # Intake form step components
│   ├── results/                 # ScoreDiagnosis, ActionPlan, ScoreProjectionChart
│   ├── chat/                    # ChatPanel (Warren AI coach)
│   └── shared/                  # Reusable UI components
├── lib/
│   ├── ai/
│   │   ├── provider.ts          # OpenAI client + model config
│   │   ├── prompts.ts           # System prompts for analysis and chat
│   │   └── validate.ts          # Post-LLM validation and clamping
│   ├── schemas/
│   │   ├── snapshot.ts          # Zod schema for financial input
│   │   └── analysis.ts          # Zod schemas for LLM outputs
│   ├── context/
│   │   ├── snapshotContext.tsx   # Snapshot + analysis state
│   │   └── personasContext.tsx   # Mock persona data
│   └── mocks/
│       └── personas.ts          # Maria (580), James (695), Priya (490)
└── types/
    └── financialSnapshot.ts     # TypeScript type definitions
```

### AI Pipeline

The analysis engine uses a **chained two-call architecture** with Zod-validated structured outputs:

```
Financial Snapshot
        │
        ▼
┌───────────────────────────┐
│  Call 1: generateObject() │  → Zod schema: diagnosisAndPlanSchema
│  Diagnosis + Action Plan  │
└─────────────┬─────────────┘
              │ (output fed as context)
              ▼
┌───────────────────────────┐
│  Call 2: generateObject() │  → Zod schema: projectionsSchema
│  12-Month Projections     │
└─────────────┬─────────────┘
              │
              ▼
  validateAndClampAnalysis()    ← Post-LLM semantic guardrails
              │
              ▼
       Final Response
```

**Why Zod with `generateObject()`?** The Vercel AI SDK's `generateObject()` uses Zod schemas to constrain the LLM's output structure at generation time, not just at validation time. This means the LLM is guided to produce conforming JSON, and the SDK validates the result against the schema before returning. This approach provides both structural enforcement and type safety without a separate parsing step.

### AI Guardrails

LLM outputs are validated at two levels:

1. **Structural (Zod schemas):** Field types, required fields, array lengths (3 factors, 3-5 actions), score ranges (300-850), impact caps (max 100 points per action).

2. **Semantic (post-LLM validation in `validate.ts`):**
   - Clamp all projected scores to 300-850
   - Force month 0 projection to equal the user's actual current score
   - Enforce monotonically non-decreasing projections (score doesn't dip)
   - Cap individual action impacts at 100 points
   - Ensure at least one "quick win" action (achievable in under 30 days)

3. **Prompt-level constraints:**
   - Actions must be financially feasible given the user's net income
   - Each action must tie to a diagnosis factor, plus at least one extra
   - Chat refuses off-topic questions and redirects to credit goals

### Chat Architecture

The coaching chat uses **streaming** via `streamText()` and the `useChat` hook from the Vercel AI SDK. The chat receives the user's full financial snapshot and the complete analysis as system context, so "Warren" can reference specific account names, balances, and the action plan in responses.

### State Management

No database. All state is managed client-side via React context:

- **SnapshotContext:** Holds the financial snapshot and analysis results
- **PersonasContext:** Provides mock persona data for quick-fill

Data flows through the app as: Wizard → Context → API call → Context → Dashboard.

### Mock Personas

Three built-in personas for testing without manual data entry:

| Persona | Score | Profile |
|---|---|---|
| Maria | 580 | High utilization, late payments, medical collection |
| James | 695 | Moderate utilization, student loans, short credit history |
| Priya | 490 | Maxed cards, multiple collections, recent late payments |

## Testing

Tests focus on the highest-signal areas: AI output validation and API behavior.

```bash
pnpm test
```

- **`schemas.test.ts`** — Zod schema validation (rejects bad LLM outputs, enforces ranges/caps) + post-LLM clamping logic (monotonic projections, quick win enforcement)
- **`api-analyze.test.ts`** — API route behavior (valid responses, chained LLM calls, 400 on bad input, 500 on LLM failure, clamping in the route)
- **`form-validation.test.ts`** — Input schema validation (all 3 personas pass, score bounds, card/loan limits)

## Design Decisions

- **Two LLM calls instead of one:** Splitting diagnosis+plan from projections gives the second call the full plan as context, producing more realistic month-by-month projections. It also keeps each call's output schema focused and easier to validate.
- **Post-LLM validation layer:** LLMs can hallucinate numbers. Rather than trusting the model to always produce valid scores, we clamp and correct after generation. This is a safety net, not a replacement for good prompting.
- **No database:** The spec calls for a prototype. React context keeps the architecture simple and the focus on the AI pipeline.
- **Warren persona:** A named AI coach persona ("Warren") creates a more personal, encouraging experience for users who may be financially stressed. The persona is scoped to the chat — the rest of the UI stays neutral.
