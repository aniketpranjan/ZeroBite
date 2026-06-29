"use client";

import {
  PieChart, Pie, Cell, Tooltip,
  ResponsiveContainer, Legend,
} from "recharts";

interface StatusDonutProps {
  available: number;
  claimed: number;
  completed: number;
  expired: number;
}

const STATUSES = [
  { key: "available", label: "Available", color: "#16a34a" },
  { key: "claimed",   label: "Claimed",   color: "#2563eb" },
  { key: "completed", label: "Completed", color: "#6b7280" },
  { key: "expired",   label: "Expired",   color: "#dc2626" },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-3 py-2 text-sm">
      <p className="font-semibold text-gray-800">{name}</p>
      <p className="text-gray-500">{value} listing{value !== 1 ? "s" : ""}</p>
    </div>
  );
}

export default function StatusDonut(props: StatusDonutProps) {
  const data = STATUSES
    .map((s) => ({ name: s.label, value: props[s.key as keyof StatusDonutProps], color: s.color }))
    .filter((d) => d.value > 0);

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5">
      <h3 className="text-sm font-bold text-gray-900 mb-5">Listing Status Breakdown</h3>
      {total === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">No listings yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              iconType="circle"
              iconSize={8}
              formatter={(value) => (
                <span className="text-xs text-gray-600">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
