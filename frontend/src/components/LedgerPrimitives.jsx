import React from 'react';

/**
 * Flat geometric ledger mark in the single accent ink.
 * Three calibrated horizontal ledger bars inside a crisp frame.
 */
export function BrandMark({ className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2.5"
        y="2.5"
        width="19"
        height="19"
        rx="4"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <line x1="7" y1="8.5" x2="14" y2="8.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <line x1="7" y1="12.5" x2="17" y2="12.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <line x1="7" y1="16.5" x2="11.5" y2="16.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Normalize backend tier keys into quiet sentence-case labels.
 */
export function formatTierLabel(tier) {
  switch (tier) {
    case 'EXCELLENT':
      return 'Prime';
    case 'GOOD':
      return 'Good';
    case 'FAIR':
      return 'Fair';
    case 'HIGH_RISK':
      return 'High risk';
    default:
      return 'Fair';
  }
}

export function getTierColor(score, tier) {
  if (tier === 'EXCELLENT' || score >= 80) return '#15803d';
  if (tier === 'GOOD' || score >= 65) return '#166534';
  if (tier === 'FAIR' || score >= 50) return '#a16207';
  return '#b91c1c';
}

export function formatCurrency(amount) {
  const value = Number(amount || 0);
  return `$${Math.round(value).toLocaleString('en-US')}`;
}

export function formatDossierId(id) {
  if (!id) return 'CR-000000';
  return `CR-${String(id).slice(-6).toUpperCase()}`;
}

export function formatLivelihood(type) {
  const map = {
    gig_worker: 'Gig driver & courier',
    street_vendor: 'Street market merchant',
    freelancer: 'Independent artisan',
    micro_merchant: 'Micro-retail owner',
    daily_wage: 'Daily wage worker',
    other: 'Informal trade',
  };
  return map[type] || String(type || 'Informal trade').replace(/_/g, ' ');
}

/**
 * Quiet status indicator: 6px semantic dot + sentence-case label.
 */
export function StatusIndicator({ status }) {
  const config = {
    APPROVED: { label: 'Approved', dot: 'bg-signal-positive', text: 'text-signal-positive' },
    REJECTED: { label: 'Declined', dot: 'bg-signal-risk', text: 'text-signal-risk' },
    MANUAL_REVIEW: { label: 'Under review', dot: 'bg-signal-caution', text: 'text-signal-caution' },
    PENDING: { label: 'Pending', dot: 'bg-ink-muted', text: 'text-ink-secondary' },
  }[status] || { label: 'Pending', dot: 'bg-ink-muted', text: 'text-ink-secondary' };

  return (
    <span className={`inline-flex items-center gap-2 text-[13px] font-normal ${config.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${config.dot}`} />
      <span>{config.label}</span>
    </span>
  );
}

/**
 * Signature detail: calibrated 0–100 hairline threshold scale with a crisp marker.
 * Used inline in underwriting tables and beneath the score dial.
 */
export function ScoreScaleBar({ score = 0, tier = 'FAIR', compact = false }) {
  const clamped = Math.min(Math.max(Number(score) || 0, 0), 100);
  const color = getTierColor(clamped, tier);

  if (compact) {
    return (
      <div className="inline-flex items-center gap-3">
        <span className="font-mono text-[13px] font-medium text-ink-primary tabular w-7 text-right">
          {clamped}
        </span>
        <div className="relative w-20 h-3 flex items-center" aria-hidden="true">
          <div className="w-full h-[2px] bg-ledger-subtle rounded-full overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{ width: `${clamped}%`, backgroundColor: color }}
            />
          </div>
          {/* Calibrated threshold ticks at 50 and 80 */}
          <span className="absolute left-1/2 top-1/2 -translate-y-1/2 w-px h-2 bg-ink-primary/15" />
          <span className="absolute left-[80%] top-1/2 -translate-y-1/2 w-px h-2 bg-ink-primary/15" />
        </div>
        <span className="text-xs text-ink-muted w-16">{formatTierLabel(tier)}</span>
      </div>
    );
  }

  return (
    <div className="w-full space-y-2">
      <div className="relative h-4 flex items-center">
        <div className="w-full h-[3px] bg-ledger-subtle rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-[transform,opacity] duration-300 ease-ledger origin-left"
            style={{
              width: '100%',
              transform: `scaleX(${clamped / 100})`,
              backgroundColor: color,
            }}
          />
        </div>
        {/* Threshold ticks: 50 (Fair), 65 (Good), 80 (Prime) */}
        <span className="absolute left-1/2 top-1/2 -translate-y-1/2 w-px h-3 bg-ink-primary/20" />
        <span className="absolute left-[65%] top-1/2 -translate-y-1/2 w-px h-2.5 bg-ink-primary/15" />
        <span className="absolute left-[80%] top-1/2 -translate-y-1/2 w-px h-3 bg-ink-primary/20" />
        {/* Calibrated marker dot */}
        <span
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border-2 border-white"
          style={{ left: `${clamped}%`, backgroundColor: color }}
        />
      </div>
      <div className="flex items-center justify-between text-xs font-mono text-ink-muted tabular">
        <span>0</span>
        <span>50 Fair</span>
        <span>80 Prime</span>
        <span>100</span>
      </div>
    </div>
  );
}
