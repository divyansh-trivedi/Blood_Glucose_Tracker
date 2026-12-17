import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { SLOTS } from '../utils/helpers';

const COLORS = {
  morning: '#257de0',
  after_breakfast: '#f47230',
  after_lunch: '#00b894',
  after_dinner: '#f2a600',
};

export default function ReadingsChart({ report }) {
  // one object for each day of the month: { day: 1, morning: 110, after_lunch: 150 }
  const lastDay = Number(report.to.slice(8));
  const data = [];
  for (let day = 1; day <= lastDay; day++) data.push({ day });

  report.readings.forEach((reading) => {
    const day = Number(reading.date.slice(8));
    data[day - 1][reading.slot] = reading.value;
  });

  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={data} margin={{ top: 10, right: 10 }}>
        <CartesianGrid vertical={false} stroke="#e6e9ed" />
        <XAxis dataKey="day" />
        <YAxis unit=" mg/dl" width={80} />
        <Tooltip labelFormatter={(day) => `Day ${day}`} itemSorter={null} />
        <Legend itemSorter={null} />
        {Object.keys(SLOTS).map((slot) => (
          <Line
            key={slot}
            dataKey={slot}
            name={SLOTS[slot]}
            stroke={COLORS[slot]}
            strokeWidth={2}
            connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
