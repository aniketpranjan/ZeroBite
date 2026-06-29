"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from "recharts";

interface CategoryChartProps {
  data: { category: string; count: number }[];
  total: number;
}

const categoryLabels: Record<string, string> = {
  cooked:           "🍛 Cooked",
  raw:              "🥩 Raw",
  packaged:         "📦 Packaged",
  dairy:            "🥛 Dairy",
  bakery:           "🥖 Bakery",
  fruits_vegetables:"🥦 Fruits & Veg",
  other:            "📋 Other",
};

const COLORS = [
  "#16a34a", "#059669", "#0d9488", "#0891b2",
  "#7c3aed", "#db2777", "#ea580c",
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

export default function CategoryChart({ data, total }: CategoryChartProps) {
  const chartData = data.map(({ category, count }) => ({
    name: categoryLabels[category] ?? category,
    count,
    pct: total > 0 ? Math.round((count / total) * 100) : 0,
  }));

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5">
      <h3 className="text-sm font-bold text-gray-900 mb-5">Listings by Category</h3>
      {chartData.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">No data yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: "#6b7280" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "#6b7280" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f9fafb" }} />
            <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
              {chartData.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
