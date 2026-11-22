import React from 'react';

const PIPELINE_STAGES = [
  {
    index: '01',
    title: 'Synthetic population dataset',
    runtime: 'Faker + Pandas',
    body: 'Generates 2,000 synthetic records representing informal gig workers, street merchants, and daily-wage earners. Models wallet velocity, utility payment lag, recharge consistency, and platform ratings against a logistic latent default risk distribution.',
    metaLeft: '2,000 training rows',
    metaRight: 'Target: loan_default (0/1)',
  },
  {
    index: '02',
    title: 'XGBoost risk classifier',
    runtime: 'Gradient boosted trees',
    body: 'Trained across six behavioral alternative features using a log-loss objective. Calibrated probability estimates map directly to the 0–100 CredAlt trust score and four underwriting bands (Prime, Good, Fair, High risk).',
    metaLeft: 'ROC-AUC 0.9656',
    metaRight: 'Holdout accuracy 97.5%',
  },
  {
    index: '03',
    title: 'SHAP local attribution',
    runtime: 'TreeExplainer',
    body: 'Decomposes each individual prediction into exact additive marginal contributions. Loan officers inspect which specific behavioral signals raised or reduced the applicant’s trust score before making a decision.',
    metaLeft: 'Exact local additivity',
    metaRight: 'Per-applicant breakdown',
  },
  {
    index: '04',
    title: 'Credit memo synthesis',
    runtime: 'Google Gemini 2.5 Flash',
    body: 'Synthesizes the borrower’s telemetry, trust score, and top SHAP drivers into a three-to-four sentence plain-English underwriting memo. Falls back immediately to a deterministic rule synthesizer if the cloud API is unavailable.',
    metaLeft: 'Sub-2s direct API',
    metaRight: 'Instant rule fallback',
  },
];

const FEATURE_MATRIX = [
  {
    feature: 'wallet_transaction_frequency',
    context: 'Monthly digital wallet payments received and vendor transfers',
    range: '5 – 120 txns/mo',
    direction: 'Higher lowers default risk',
    positive: true,
  },
  {
    feature: 'avg_utility_days_late',
    context: 'Average days past due on power, water, or cooking gas bills',
    range: '0 – 45 days',
    direction: 'Higher raises default risk',
    positive: false,
  },
  {
    feature: 'prepaid_recharge_regularity',
    context: 'Consistency percentage in recurring mobile phone and data top-ups',
    range: '10% – 100%',
    direction: 'Higher lowers default risk',
    positive: true,
  },
  {
    feature: 'gig_platform_rating',
    context: 'Customer rating across delivery, rideshare, or freelance marketplaces',
    range: '1.50 – 5.00',
    direction: 'Higher lowers default risk',
    positive: true,
  },
  {
    feature: 'monthly_income_estimate',
    context: 'Inferred monthly cash inflows from digital merchant and wallet flows',
    range: '$300 – $5,000',
    direction: 'Higher lowers default risk',
    positive: true,
  },
  {
    feature: 'microloan_repayment_ratio',
    context: 'On-time fulfillment ratio across peer micro-advances',
    range: '40% – 100%',
    direction: 'Higher lowers default risk',
    positive: true,
  },
];

export default function ModelSpec() {
  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 animate-enter">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-2xl font-medium text-ink-primary leading-tight">
          Scoring model specification
        </h1>
        <p className="text-sm text-ink-secondary max-w-2xl">
          How CredAlt transforms informal behavioral signals into calibrated default probabilities, local SHAP attributions, and underwriting memos
        </p>
      </div>

      {/* Pipeline Architecture Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PIPELINE_STAGES.map((stage) => (
          <section
            key={stage.index}
            className="p-6 rounded-xl bg-ledger-surface border border-hairline shadow-card flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-xs text-ink-muted tabular">{stage.index}</span>
                  <h2 className="text-[15px] font-medium text-ink-primary">{stage.title}</h2>
                </div>
                <span className="font-mono text-xs text-ink-muted shrink-0">{stage.runtime}</span>
              </div>
              <p className="text-[13px] leading-relaxed text-ink-secondary">{stage.body}</p>
            </div>

            <div className="pt-3 border-t border-hairline flex items-center justify-between text-xs font-mono tabular text-ink-muted">
              <span>{stage.metaLeft}</span>
              <span>{stage.metaRight}</span>
            </div>
          </section>
        ))}
      </div>

      {/* Feature Matrix Table */}
      <section className="bg-ledger-surface rounded-xl border border-hairline shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-hairline">
          <h2 className="text-[15px] font-medium text-ink-primary">
            Alternative feature matrix
          </h2>
          <p className="text-xs text-ink-muted mt-1">
            Six quantitative variables used in place of traditional bureau records
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-ledger-bg border-b border-hairline text-xs text-ink-muted">
                <th className="py-3 px-6 font-medium">Feature</th>
                <th className="py-3 px-4 font-medium">Signal definition</th>
                <th className="py-3 px-4 font-medium">Expected range</th>
                <th className="py-3 px-6 font-medium">Risk direction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-[13px]">
              {FEATURE_MATRIX.map((row) => (
                <tr key={row.feature}>
                  <td className="py-3 px-6 font-mono text-xs font-medium text-ink-primary whitespace-nowrap">
                    {row.feature}
                  </td>
                  <td className="py-3 px-4 text-ink-secondary">{row.context}</td>
                  <td className="py-3 px-4 font-mono text-xs tabular text-ink-muted whitespace-nowrap">
                    {row.range}
                  </td>
                  <td
                    className={`py-3 px-6 text-xs font-medium whitespace-nowrap ${
                      row.positive ? 'text-signal-positive' : 'text-signal-risk'
                    }`}
                  >
                    {row.direction}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
