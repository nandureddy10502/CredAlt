import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  Cell,
  CartesianGrid,
} from 'recharts';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;
  const isPositive = data.shapValue >= 0;

  return (
    <div className="bg-ink-primary text-white p-3 rounded-lg shadow-popover text-xs max-w-xs space-y-2">
      <div className="font-medium text-[13px] text-white">{data.displayName}</div>
      <div className="flex items-center justify-between gap-4 text-white/70">
        <span>Observed value</span>
        <span className="font-mono tabular text-white">{String(data.featureValue)}</span>
      </div>
      <div className="flex items-center justify-between gap-4 pt-2 border-t border-white/15">
        <span className="text-white/70">Score impact</span>
        <span
          className="font-mono font-medium tabular"
          style={{ color: isPositive ? '#4cc38a' : '#f07178' }}
        >
          {isPositive ? '+' : ''}
          {data.shapValue.toFixed(2)} pts
        </span>
      </div>
      {data.description && (
        <p className="text-white/65 leading-relaxed pt-1">{data.description}</p>
      )}
    </div>
  );
};

export default function ShapChart({ shapData = [] }) {
  if (!shapData || shapData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-ink-muted text-sm">
        No feature attribution data recorded for this file
      </div>
    );
  }

  const chartData = shapData.map((item) => ({
    feature: item.feature,
    displayName: item.displayName || item.feature,
    featureValue: item.featureValue,
    shapValue: Number(item.shapValue),
    impact: item.impact,
    description: item.description,
  }));

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-hairline">
        <div>
          <h3 className="text-[15px] font-medium text-ink-primary">
            Feature attribution
          </h3>
          <p className="text-xs text-ink-muted mt-1">
            Marginal point shift on the trust score from SHAP TreeExplainer
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-ink-secondary">
          <span className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-[2px] bg-signal-positive" />
            <span>Raises score</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-[2px] bg-signal-risk" />
            <span>Raises risk</span>
          </span>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 4, right: 24, left: 12, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="2 4" horizontal={false} stroke="#e6e6e1" />
            <XAxis
              type="number"
              domain={['dataMin - 4', 'dataMax + 4']}
              tick={{ fontSize: 12, fill: '#71716a', fontFamily: '"IBM Plex Mono", monospace' }}
              tickFormatter={(v) => `${v > 0 ? '+' : ''}${Math.round(v)}`}
              stroke="rgba(22, 22, 20, 0.12)"
              axisLine={{ stroke: 'rgba(22, 22, 20, 0.12)' }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="displayName"
              width={168}
              tick={{ fontSize: 12, fill: '#52524c', fontFamily: '"IBM Plex Sans", sans-serif' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: 'rgba(22, 22, 20, 0.035)' }}
            />
            <ReferenceLine x={0} stroke="rgba(22, 22, 20, 0.28)" strokeWidth={1} />
            <Bar dataKey="shapValue" radius={[2, 2, 2, 2]} barSize={16}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.shapValue >= 0 ? '#15803d' : '#b91c1c'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
