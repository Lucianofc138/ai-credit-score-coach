# Implementation Plan — AI Credit Score Coach

## Decisions

| # | Decision | Choice |
|---|----------|--------|
| 1 | LLM integration | Vercel AI SDK (`ai`) — provider-agnostic |
| 2 | Underlying provider | OpenAI (`@ai-sdk/openai`, gpt-4o) |
| 3 | Structured outputs | Zod schemas + `generateObject()` |
| 4 | Prompt strategy | 2 calls: diagnosis+plan together, then projections |
| 5 | Wizard steps | 4 steps: Score/Income/Goal, Cards, Loans, Negative Marks |
| 6 | Form management | React Hook Form + `@hookform/resolvers` + Zod |
| 7 | Charting | Recharts |
| 8 | Results routing | `/dashboard` route with tabs/sections |
| 9 | Chat placement | Persistent side panel on dashboard |
| 10 | Testing | Vitest |
| 11 | What to test | Schema validation, form validation, API route integration |
| 12 | UI components | HeroUI-first (already installed) |

## Dependencies to Install

```bash
# Runtime
pnpm add ai @ai-sdk/openai zod react-hook-form @hookform/resolvers recharts

# Dev
pnpm add -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

## Build Order

### Phase 1: Foundation
- Zod schemas for financial snapshot (form validation)
- Zod schemas for AI outputs (diagnosis, action plan, projections)
- `.env.example` with `OPENAI_API_KEY`

**Files:**
- `src/lib/schemas/snapshot.ts` — form validation schemas
- `src/lib/schemas/analysis.ts` — AI output schemas
- `.env.example`

### Phase 2: Wizard Form
- 4-step wizard with progress indicator
- Step 1: Credit score (slider 300-850), score source, monthly income, goal
- Step 2: Credit cards (1-5, dynamic array with add/remove)
- Step 3: Loans (0-3, dynamic array)
- Step 4: Negative marks (0-3, dynamic array)
- Persona quick-fill buttons at top of step 1 ("Load Maria 580 / James 695 / Priya 490")
- Pre-fill is fully editable after loading
- React Hook Form + Zod resolver for validation

**Files:**
- `src/app/page.tsx` — landing page with entry point
- `src/app/intake/page.tsx` — wizard container
- `src/components/wizard/WizardShell.tsx` — step navigation, progress bar
- `src/components/wizard/PersonaSelector.tsx` — quick-fill buttons
- `src/components/wizard/steps/ScoreIncomeGoalStep.tsx`
- `src/components/wizard/steps/CreditCardsStep.tsx`
- `src/components/wizard/steps/LoansStep.tsx`
- `src/components/wizard/steps/NegativeMarksStep.tsx`

### Phase 3: AI Analysis Engine
- LLM provider setup (Vercel AI SDK + OpenAI)
- Prompt templates for diagnosis + action plan (single call)
- Prompt template for score projections (second call)
- Output validation: scores clamped 300-850, 3-5 actions, at least one quick win
- Graceful error handling for LLM failures

**API flow:**
1. Client POSTs snapshot to `/api/analyze`
2. Server makes 2 LLM calls:
   - Call 1: `generateObject()` — returns `{ diagnosis: top 3 factors, actionPlan: 3-5 actions }`
   - Call 2: `generateObject()` — returns `{ projections: monthly scores for 12 months }` (uses diagnosis+plan as input)
3. Server validates outputs against Zod schemas, clamps scores
4. Returns combined result to client

**Files:**
- `src/app/api/analyze/route.ts` — POST endpoint
- `src/lib/ai/provider.ts` — AI SDK client setup
- `src/lib/ai/prompts.ts` — prompt templates
- `src/lib/ai/validate.ts` — post-LLM validation & clamping
- `src/types/analysis.ts` — TypeScript types (inferred from Zod)

### Phase 4: Dashboard
- `/dashboard` route with tabs: Diagnosis | Action Plan | Projections | Chat
- Score diagnosis: top 3 factors with user-specific data references
- Action plan: scannable cards, priority-ordered, with impact estimates
- Score projection chart: line/area chart (Recharts), y-axis 300-850, 12-month timeline
- Financial advice disclaimer banner
- Loading states with descriptive messages during analysis

**Files:**
- `src/app/dashboard/page.tsx` — main dashboard layout
- `src/app/dashboard/layout.tsx` — dashboard layout with sidebar chat
- `src/components/results/ScoreDiagnosis.tsx`
- `src/components/results/ActionPlan.tsx`
- `src/components/results/ActionCard.tsx`
- `src/components/results/ScoreProjectionChart.tsx`
- `src/components/shared/Disclaimer.tsx`

### Phase 5: Coaching Chat
- Streaming chat via Vercel AI SDK `useChat()` hook
- `/api/chat` route with full snapshot + plan in system prompt
- Context strategy: system prompt with snapshot + plan summary, sliding window for messages
- Chat in persistent right side panel on dashboard
- Indicator: "AI coach has reviewed your profile"
- Guardrails: refuse clearly harmful advice

**Files:**
- `src/app/api/chat/route.ts` — streaming chat endpoint
- `src/components/chat/ChatPanel.tsx` — side panel container
- `src/components/chat/ChatMessages.tsx` — message list with streaming
- `src/components/chat/ChatInput.tsx` — input with send button

### Phase 6: Testing
- Test A: Zod schema validation — good/bad LLM outputs, score clamping, action count
- Test B: Form validation — edge cases (score 900, negative income, 0 cards)
- Test C: API route integration — mock LLM provider, verify `/api/analyze` response shape

**Files:**
- `src/__tests__/schemas.test.ts`
- `src/__tests__/form-validation.test.ts`
- `src/__tests__/api-analyze.test.ts`
- `vitest.config.ts`

### Phase 7: Polish & Deliverables
- Mobile-responsive layout
- Loading/error/empty states throughout
- `.env.example` with required env vars
- `README.md` with setup instructions + architecture notes
- Meaningful commit history (commit after each phase)
- Financial disclaimer banner

## Existing Assets
- Types: `src/types/financialSnapshot.ts`
- Mock personas: `src/lib/mocks/personas.ts` (Maria, James, Priya)
- Context: `src/lib/context/personasContext.tsx`
- UI: HeroUI + Tailwind + Framer Motion already installed
- Error handling: `src/app/global-error.tsx`, `src/app/not-found.tsx`

## What NOT to Build
- No authentication
- No real credit bureau integrations
- No payment processing
- No data persistence between sessions
- No deployment
