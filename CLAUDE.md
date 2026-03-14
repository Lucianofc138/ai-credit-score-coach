# CLAUDE.md

## Project

AI Credit Score Coach — a prototype that takes a user's financial snapshot and delivers a personalized, prioritized action plan using AI. Built as a technical assessment (Sr Full-Stack Engineer).

## Tech Stack

- Next.js 16 (App Router) + React 19 + TypeScript 5.9
- Package manager: pnpm
- LLM integration: any provider (OpenAI, Anthropic, etc.)
- No database — all data is mocked, state via React context

## Commands

- `pnpm dev` — start dev server
- `pnpm build` — production build
- `pnpm start` — run production server
- `pnpm lint` — run ESLint
- `pnpm typecheck` — run TypeScript type checking

## Project Structure

- `src/app/` — Next.js App Router pages and layouts
- `src/lib/mocks/` — mock persona data (Maria 580, James 695, Priya 490)
- `src/lib/context/` — React context providers
- `src/types/` — TypeScript type definitions (FinancialSnapshot, CreditCard, Loan, NegativeMark)
- `src/data/` — data files

## Key Features to Build

1. **Financial Snapshot Intake** — multi-step wizard form with quick-fill mock personas
2. **AI Analysis Engine** — score diagnosis (top 3 factors) + personalized action plan (3-5 actions) with structured LLM outputs
3. **Coaching Chat** — conversational follow-up with full context of snapshot + plan, streaming responses
4. **Score Projection Chart** — line/area chart showing projected score improvement

## Conventions

- Path alias: `@/*` maps to `./src/*`
- Strict TypeScript mode
- Structured outputs from LLM (JSON mode, tool calling, or Zod validation)
- Graceful LLM failure handling required
- At least 2 tests required
- Credit scores must stay in 300-850 range (validate LLM outputs)
