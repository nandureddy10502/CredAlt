import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../config/api';
import ScoreGauge from './ScoreGauge';
import ShapChart from './ShapChart';
import {
  StatusIndicator,
  formatCurrency,
  formatDossierId,
  formatLivelihood,
  formatTierLabel,
} from './LedgerPrimitives';
import {
  ArrowLeft,
  Check,
  AlertTriangle,
  X,
  User,
  Phone,
  Mail,
  Briefcase,
} from 'lucide-react';

export default function ApplicationDetail({ application: initialApp, onBack }) {
  const { id } = useParams();
  const { token, isOfficer } = useAuth();
  const navigate = useNavigate();

  const [application, setApplication] = useState(initialApp || null);
  const [loading, setLoading] = useState(!initialApp && !!id);
  const [officerNotes, setOfficerNotes] = useState(initialApp?.officerNotes || '');
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);
  const [error, setError] = useState(null);

  const appId = id || initialApp?._id || initialApp?.id;

  useEffect(() => {
    if (!initialApp && appId && token) {
      const fetchApp = async () => {
        try {
          setLoading(true);
          setError(null);
          const res = await fetch(apiUrl(`/api/applications/${appId}`), {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          const result = await res.json();
          if (result.success && result.data) {
            setApplication(result.data);
            setOfficerNotes(result.data.officerNotes || '');
          } else {
            setError(result.error || 'Dossier not found.');
          }
        } catch (err) {
          setError(err.message || 'Unable to load dossier.');
        } finally {
          setLoading(false);
        }
      };
      fetchApp();
    }
  }, [appId, initialApp, token]);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(isOfficer ? '/dashboard' : '/portal');
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    if (!isOfficer) return;
    setIsUpdating(true);
    setActionMessage(null);
    try {
      const res = await fetch(apiUrl(`/api/applications/${appId}/status`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus, notes: officerNotes }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) {
        throw new Error(result.error || 'Unable to update status.');
      }
      setApplication(result.data);
      const statusLabel = {
        APPROVED: 'Approved',
        MANUAL_REVIEW: 'Under review',
        REJECTED: 'Declined',
        PENDING: 'Pending',
      }[newStatus] || newStatus;
      setActionMessage({ type: 'success', text: `Dossier saved as ${statusLabel}` });
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message || 'Unable to update status' });
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <div className="w-5 h-5 border-2 border-ink-primary/20 border-t-accent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-ink-muted">Loading underwriting dossier</p>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="p-8 max-w-md mx-auto text-center space-y-4 bg-ledger-surface rounded-xl border border-hairline shadow-card">
        <p className="text-sm text-signal-risk">{error || 'Dossier not found'}</p>
        <button
          type="button"
          onClick={handleBack}
          className="h-9 px-4 text-sm font-medium rounded-lg bg-accent text-white hover:bg-accent-hover transition-colors duration-150"
        >
          Back to queue
        </button>
      </div>
    );
  }

  const { applicantSnapshot = {}, metrics = {}, aiResults = {}, status = 'PENDING' } = application;
  const trustScore = aiResults.trustScore ?? 50;
  const creditTier = aiResults.creditTier ?? 'FAIR';
  const defaultProb = aiResults.defaultProbability ?? 0.15;
  const shapValues = aiResults.shapValues || [];
  const reportText = aiResults.riskAssessmentReport || 'No underwriting assessment recorded for this file.';
  const llmEngine = aiResults.llmModelUsed || 'Google Gemini 2.5 Flash';

  const telemetryItems = [
    {
      label: 'Wallet activity',
      value: metrics.wallet_transaction_frequency != null ? String(metrics.wallet_transaction_frequency) : 'N/A',
      unit: 'txns per month',
    },
    {
      label: 'Utility delinquency',
      value: metrics.avg_utility_days_late != null ? `${Number(metrics.avg_utility_days_late).toFixed(1)}d` : 'N/A',
      unit: 'average days late',
    },
    {
      label: 'Recharge cadence',
      value: metrics.prepaid_recharge_regularity != null ? `${Math.round(metrics.prepaid_recharge_regularity)}%` : 'N/A',
      unit: 'monthly regularity',
    },
    {
      label: 'Platform rating',
      value: metrics.gig_platform_rating != null ? `${Number(metrics.gig_platform_rating).toFixed(2)} / 5.0` : 'N/A',
      unit: 'verified customer score',
    },
    {
      label: 'Monthly cashflow',
      value: formatCurrency(metrics.monthly_income_estimate),
      unit: 'estimated inflow',
    },
    {
      label: 'Microloan repayment',
      value: `${Math.round((metrics.microloan_repayment_ratio ?? 0.95) * 100)}%`,
      unit: 'on-time fulfillment',
    },
  ];

  return (
    <div className="space-y-6 pb-12 animate-enter">
      {/* Dossier Header */}
      <div className="bg-ledger-surface p-5 rounded-xl border border-hairline shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-hairline text-ink-secondary hover:text-ink-primary hover:bg-ledger-raised transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
            title="Back"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-xl font-medium text-ink-primary leading-tight">
                {applicantSnapshot.fullName || 'Unnamed applicant'}
              </h1>
              <StatusIndicator status={status} />
            </div>
            <div className="flex items-center gap-3 text-xs text-ink-muted font-mono tabular mt-1">
              <span>{formatDossierId(appId)}</span>
              {application.reviewedBy && (
                <>
                  <span aria-hidden="true">/</span>
                  <span className="font-sans">Reviewed by {application.reviewedBy}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Decision Controls: 1 primary + 2 quiet secondary */}
        {isOfficer && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleUpdateStatus('APPROVED')}
              className="h-9 px-4 inline-flex items-center gap-2 text-[13px] font-medium rounded-lg bg-accent text-white hover:bg-accent-hover transition-colors duration-150 ease-ledger active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
            >
              <Check className="w-4 h-4" strokeWidth={1.5} />
              <span>Approve</span>
            </button>
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleUpdateStatus('MANUAL_REVIEW')}
              className="h-9 px-3 inline-flex items-center gap-2 text-[13px] font-medium rounded-lg bg-ledger-surface border border-hairline text-ink-primary hover:bg-ledger-raised transition-colors duration-150 ease-ledger active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
            >
              <AlertTriangle className="w-4 h-4 text-ink-muted" strokeWidth={1.5} />
              <span>Flag for review</span>
            </button>
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleUpdateStatus('REJECTED')}
              className="h-9 px-3 inline-flex items-center gap-2 text-[13px] font-medium rounded-lg bg-ledger-surface border border-hairline text-signal-risk hover:bg-signal-riskSoft transition-colors duration-150 ease-ledger active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-risk/30"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
              <span>Decline</span>
            </button>
          </div>
        )}
      </div>

      {actionMessage && (
        <div
          className={`px-4 py-3 rounded-lg text-[13px] border ${
            actionMessage.type === 'success'
              ? 'bg-signal-positiveSoft text-signal-positive border-signal-positive/20'
              : 'bg-signal-riskSoft text-signal-risk border-signal-risk/20'
          }`}
        >
          {actionMessage.text}
        </div>
      )}

      {/* Main Content Split: 4 cols summary, 8 cols analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-4 space-y-6">
          <ScoreGauge score={trustScore} tier={creditTier} size={192} />

          {/* Risk Summary */}
          <div className="bg-ledger-surface p-5 rounded-xl border border-hairline shadow-card space-y-4">
            <h2 className="text-sm font-medium text-ink-primary">Risk summary</h2>
            <dl className="divide-y divide-hairline text-[13px]">
              <div className="flex justify-between items-center py-3 first:pt-0">
                <dt className="text-ink-muted">Default probability</dt>
                <dd className="font-mono font-medium tabular text-ink-primary">
                  {(defaultProb * 100).toFixed(1)}%
                </dd>
              </div>
              <div className="flex justify-between items-center py-3">
                <dt className="text-ink-muted">Credit tier</dt>
                <dd className="font-medium text-ink-primary">{formatTierLabel(creditTier)}</dd>
              </div>
              <div className="flex justify-between items-center py-3">
                <dt className="text-ink-muted">Requested principal</dt>
                <dd className="font-mono font-medium tabular text-ink-primary">
                  {formatCurrency(applicantSnapshot.requestedLoanAmount)}
                </dd>
              </div>
              <div className="flex justify-between items-center py-3 last:pb-0 gap-4">
                <dt className="text-ink-muted shrink-0">Loan purpose</dt>
                <dd className="text-ink-primary text-right truncate">
                  {applicantSnapshot.loanPurpose || 'Working capital'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Borrower Profile */}
          <div className="bg-ledger-surface p-5 rounded-xl border border-hairline shadow-card space-y-4">
            <h2 className="text-sm font-medium text-ink-primary">Borrower profile</h2>
            <ul className="space-y-3 text-[13px]">
              <li className="flex items-center gap-3 text-ink-primary">
                <User className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.5} />
                <span className="font-medium">{applicantSnapshot.fullName}</span>
              </li>
              <li className="flex items-center gap-3 text-ink-secondary">
                <Mail className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.5} />
                <span className="truncate font-mono text-xs">{applicantSnapshot.email}</span>
              </li>
              <li className="flex items-center gap-3 text-ink-secondary">
                <Phone className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.5} />
                <span className="font-mono text-xs tabular">{applicantSnapshot.phone}</span>
              </li>
              <li className="flex items-center gap-3 text-ink-secondary">
                <Briefcase className="w-4 h-4 text-ink-muted shrink-0" strokeWidth={1.5} />
                <span>{formatLivelihood(applicantSnapshot.employmentType)}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Underwriting Assessment Narrative */}
          <section className="bg-ledger-surface p-6 rounded-xl border border-hairline shadow-card space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-hairline">
              <h2 className="text-[15px] font-medium text-ink-primary">
                Underwriting assessment
              </h2>
              <span className="text-xs font-mono text-ink-muted">
                {llmEngine}
              </span>
            </div>

            <div className="border-l-2 border-accent pl-4 text-sm leading-relaxed text-ink-primary">
              {reportText}
            </div>
          </section>

          {/* SHAP Feature Contribution Chart */}
          <section className="bg-ledger-surface p-6 rounded-xl border border-hairline shadow-card">
            <ShapChart shapData={shapValues} />
          </section>

          {/* Alternative Telemetry Ledger */}
          <section className="bg-ledger-surface p-6 rounded-xl border border-hairline shadow-card space-y-4">
            <h2 className="text-[15px] font-medium text-ink-primary">
              Alternative telemetry
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {telemetryItems.map((item) => (
                <div
                  key={item.label}
                  className="p-4 rounded-lg bg-ledger-bg border border-hairline space-y-1"
                >
                  <div className="text-xs text-ink-muted">{item.label}</div>
                  <div className="text-base font-mono font-medium tabular text-ink-primary">
                    {item.value}
                  </div>
                  <div className="text-xs text-ink-muted">{item.unit}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Officer Notes */}
          {isOfficer && (
            <section className="bg-ledger-surface p-6 rounded-xl border border-hairline shadow-card space-y-4">
              <label
                htmlFor="officer-notes"
                className="block text-[15px] font-medium text-ink-primary"
              >
                Underwriter notes
              </label>
              <textarea
                id="officer-notes"
                rows={3}
                value={officerNotes}
                onChange={(e) => setOfficerNotes(e.target.value)}
                placeholder="Notes for file"
                className="w-full text-sm p-3 rounded-lg border border-hairline bg-ledger-surface text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition-colors duration-150"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() => handleUpdateStatus(status)}
                  className="h-9 px-4 text-[13px] font-medium rounded-lg bg-ledger-surface border border-hairline text-ink-primary hover:bg-ledger-raised transition-colors duration-150 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
                >
                  Save notes
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
