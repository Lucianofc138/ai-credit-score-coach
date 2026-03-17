/**
 * Quick console test for the /api/analyze endpoint.
 * Usage: pnpm test:analyze [maria|james|priya]
 */

import { maria, james, priya } from "../src/lib/mocks/personas";

const personas = { maria, james, priya };

async function main() {
  const name = (process.argv[2] ?? "maria") as keyof typeof personas;

  if (!personas[name]) {
    console.error(`Unknown persona: ${name}. Use: maria, james, or priya`);
    process.exit(1);
  }

  const persona = personas[name];
  console.log(`\n🧪 Testing with ${persona.name} (score: ${persona.creditScore})...\n`);

  const start = Date.now();

  const res = await fetch("http://localhost:3000/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(persona),
  });

  const elapsed = ((Date.now() - start) / 1000).toFixed(1);

  if (!res.ok) {
    const err = await res.json();
    console.error(`❌ Failed (${res.status}) in ${elapsed}s:`, err);
    process.exit(1);
  }

  const data = await res.json();

  console.log(`✅ Success in ${elapsed}s\n`);

  console.log("── DIAGNOSIS ──");
  for (const f of data.diagnosis.factors) {
    console.log(`  • ${f.factor} (~${f.estimatedPointImpact}pts)`);
    console.log(`    ${f.explanation}\n`);
  }

  console.log("── ACTION PLAN ──");
  for (const a of data.actionPlan.actions) {
    const tag = a.isQuickWin ? " ⚡ QUICK WIN" : "";
    console.log(`  ${a.title}${tag}`);
    console.log(`    +${a.estimatedScoreImpactMin}-${a.estimatedScoreImpactMax}pts in ~${a.timelineInDays} days`);
    console.log(`    ${a.whatToDo}\n`);
  }

  console.log("── PROJECTIONS ──");
  for (const p of data.projections.projections) {
    const bar = "█".repeat(Math.round((p.projectedScore - 300) / 10));
    console.log(`  ${p.label.padEnd(10)} ${p.projectedScore} ${bar}`);
  }
  console.log(`\n  ${data.projections.summary}\n`);
}

main();
