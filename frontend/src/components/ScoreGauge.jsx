import React from 'react';
import { ScoreScaleBar, formatTierLabel, getTierColor } from './LedgerPrimitives';

/**
 * Calibrated circular trust score dial with threshold markers
 * paired with the signature hairline score scale.
 */
export default function ScoreGauge({ score = 0, tier = 'FAIR', size = 192 }) {
  const normalizedScore = Math.min(Math.max(Math.round(Number(score) || 0), 0), 100);
  const strokeWidth = 8;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (normalizedScore / 100) * circumference;
  const strokeColor = getTierColor(normalizedScore, tier);
  const tierLabel = formatTierLabel(tier);

  return (
    <div className="flex flex-col items-center p-6 bg-ledger-surface rounded-xl border border-hairline shadow-card">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="transform -rotate-90 origin-center"
          role="img"
          aria-label={`Trust score ${normalizedScore} out of 100, ${tierLabel} tier`}
        >
          {/* Quiet neutral track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#ecece8"
            strokeWidth={strokeWidth}
            fill="transparent"
          />

          {/* Calibrated score arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-[stroke-dashoffset] duration-500 ease-ledger"
          />
        </svg>

        {/* Center Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-ink-muted">Trust score</span>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-[36px] leading-none font-medium font-mono tabular text-ink-primary">
              {normalizedScore}
            </span>
            <span className="text-xs font-mono text-ink-muted tabular">/100</span>
          </div>
          <span
            className="mt-2 text-xs font-medium"
            style={{ color: strokeColor }}
          >
            {tierLabel}
          </span>
        </div>
      </div>

      <div className="w-full mt-5 pt-4 border-t border-hairline">
        <ScoreScaleBar score={normalizedScore} tier={tier} />
      </div>
    </div>
  );
}
