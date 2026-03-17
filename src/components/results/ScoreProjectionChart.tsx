"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { Projections } from "@/lib/schemas/analysis";

type Props = { projections: Projections };

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-surface-border bg-surface-raised px-3 py-2 shadow-lg">
      <p className="text-xs text-text-muted">{label}</p>
      <p className="text-sm font-bold text-brand-400">
        {payload[0].value} pts
      </p>
    </div>
  );
}

export function ScoreProjectionChart({ projections }: Props) {
  const data = projections.projections.map((p) => ({
    name: p.label,
    score: p.projectedScore,
  }));

  const startScore = data[0]?.score ?? 300;
  const endScore = data[data.length - 1]?.score ?? 850;
  const improvement = endScore - startScore;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">
            Score Projection
          </h2>
          <p className="text-sm text-text-muted">
            Estimated 12-month trajectory
          </p>
        </div>
        {improvement > 0 && (
          <div className="text-right">
            <p className="text-2xl font-bold text-emerald-400">
              +{improvement}
            </p>
            <p className="text-xs text-text-muted">projected gain</p>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-surface-border bg-surface-raised p-4">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#818cf8" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#818cf8" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
              vertical={false}
            />
            <XAxis
              dataKey="name"
              tick={{ fill: "#64748b", fontSize: 12 }}
              axisLine={{ stroke: "#334155" }}
              tickLine={false}
            />
            <YAxis
              domain={[300, 850]}
              tick={{ fill: "#64748b", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#818cf8"
              strokeWidth={2}
              fill="url(#scoreGradient)"
              dot={{ fill: "#818cf8", r: 4, strokeWidth: 0 }}
              activeDot={{ fill: "#a5b4fc", r: 6, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className="text-sm text-text-secondary text-center italic">
        {projections.summary}
      </p>
    </div>
  );
}
