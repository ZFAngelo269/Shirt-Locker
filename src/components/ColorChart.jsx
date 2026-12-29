import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

// Usage in Analytics: <ColorChart data={analytics.colors} />
// where data = [{ color, total, hex }, ...] (from Color::usageStats()).
export default function ColorChart({ data = [] }) {
  return (
    <PieChart width={420} height={320}>
      <Pie data={data} dataKey="total" nameKey="color" outerRadius={110}>
        {data.map((entry, i) => (
          <Cell key={i} fill={entry.hex} stroke="#444" />
        ))}
      </Pie>
      <Tooltip />
      <Legend />
    </PieChart>
  );
}
