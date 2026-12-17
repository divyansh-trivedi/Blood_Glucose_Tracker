import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatShortDate } from '../utils/dates';
import { SLOTS } from '../utils/slots';

const COLORS = {
  morning: '#257de0',
  after_breakfast: '#f47230',
  after_lunch: '#00b894',
  after_dinner: '#f2a600',
};

// One row for each day: { date, morning: 110, after_lunch: 150, ... }
// Days without readings are kept so the gaps between dates stay correct.
function buildChartData(readings, from, to) {
  const month = from.slice(0, 8);
  const lastDay = Number(to.slice(8));
  const rows = [];

  for (let day = 1; day <= lastDay; day++) {
    const date = month + String(day).padStart(2, '0');
    const row = { date };
    readings.filter((r) => r.date === date).forEach((r) => (row[r.slot] = r.value));
    rows.push(row);
  }
  return rows;
}

// keeps the legend and tooltip in time-of-day order (default is alphabetical)
const bySlot = (item) => SLOTS.findIndex((slot) => slot.id === item.dataKey);

export default function ReadingsChart({ readings, from, to }) {
  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart
        data={buildChartData(readings, from, to)}
        margin={{ top: 12, left: 0, right: 16 }}
      >
        <CartesianGrid vertical={false} stroke="#e6e9ed" />
        <XAxis dataKey="date" tickFormatter={formatShortDate} minTickGap={24} fontSize={12} />
        <YAxis
          width={56}
          fontSize={12}
          label={{ value: 'mg/dl', angle: -90, position: 'insideLeft', fontSize: 12 }}
        />
        <Tooltip
          labelFormatter={formatShortDate}
          itemStyle={{ color: '#1f2933' }}
          itemSorter={bySlot}
        />
        <Legend
          itemSorter={bySlot}
          formatter={(label) => <span className="legend-label">{label}</span>}
        />
        {SLOTS.map((slot) => (
          <Line
            key={slot.id}
            dataKey={slot.id}
            name={slot.label}
            stroke={COLORS[slot.id]}
            strokeWidth={2}
            dot={{ r: 3, fill: COLORS[slot.id] }}
            connectNulls
            isAnimationActive={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
