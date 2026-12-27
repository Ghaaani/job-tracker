import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { stageKey } from "../jobs";

const colors = {
  Applied: "#6f9bff",
  Interview: "#f2b544",
  Offer: "#4cc38a",
  Rejected: "#ee857c",
  custom: "#8b96ad",
};

const cells = (data) => data.map(({ name }) => <Cell key={name} fill={colors[stageKey(name)]} />);

// The chart library would print each label in its slice's color, which is too pale to read.
const sliceLabel = ({ x, y, textAnchor, name, value }) => (
  <text x={x} y={y} textAnchor={textAnchor} dominantBaseline="central" fill="#1a2338">
    {`${name}: ${value}`}
  </text>
);

function Chart({ title, children }) {
  return (
    <figure className="min-w-0">
      <figcaption className="mb-3 font-bold">{title}</figcaption>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 288 }}>
          {children}
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

function Analytics({ counts }) {
  // A stage with no applications has no slice, so its label would sit on top of another.
  const used = counts.filter(({ value }) => value > 0);

  return (
    <div className="grid gap-8 px-5 pb-6 md:grid-cols-2">
      <Chart title="Share of each stage">
        <PieChart>
          <Pie data={used} dataKey="value" nameKey="name" outerRadius="62%" isAnimationActive={false} label={sliceLabel}>
            {cells(used)}
          </Pie>
          <Tooltip />
        </PieChart>
      </Chart>
      <Chart title="Applications per stage">
        <BarChart data={counts} margin={{ left: -24 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: "#1a2338", fontSize: 14 }} />
          <YAxis allowDecimals={false} tick={{ fill: "#56607a", fontSize: 14 }} />
          <Tooltip />
          <Bar dataKey="value" name="Applications" radius={[6, 6, 0, 0]} isAnimationActive={false}>
            {cells(counts)}
          </Bar>
        </BarChart>
      </Chart>
    </div>
  );
}

export default Analytics;
