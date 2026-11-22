import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../config/api';
import ScoreGauge from '../components/ScoreGauge';
import ShapChart from '../components/ShapChart';
import {
  StatusIndicator,
  formatCurrency,
  formatDossierId,
} from '../components/LedgerPrimitives';
import { Plus, AlertCircle } from 'lucide-react';

export default function ApplicantPortal() {
  const { user, token } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMyApplications = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(apiUrl('/api/applications/my'), {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (data.success && Array.isArray(data.data)) {
          setApplications(data.data);
          if (data.data.length > 0) {
            setSelectedApp(data.data[0]);
          }
        } else {
          setError(data.error || 'Unable to load your applications.');
        }
      } catch (err) {
        setError(err.message || 'Unable to reach the backend service.');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchMyApplications();
    }
  }, [token]);

  return (
    <div className="space-y-6 pb-12 animate-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-ink-primary leading-tight">
            Credit portal
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            {user?.name} · Submitted applications and underwriting decisions
          </p>
        </div>

        <Link
          to="/apply"
          className="h-9 px-4 inline-flex items-center gap-2 text-[13px] font-medium rounded-lg bg-accent text-white hover:bg-accent-hover transition-colors duration-150 ease-ledger active:scale-[0.98] self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          <span>New application</span>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-signal-cautionSoft border border-signal-caution/25 text-sm text-ink-primary flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-signal-caution shrink-0 mt-0.5" strokeWidth={1.5} />
          <div>{error}</div>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center space-y-3 bg-ledger-surface rounded-xl border border-hairline shadow-card">
          <div className="w-5 h-5 border-2 border-ink-primary/20 border-t-accent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-ink-muted">Loading your dossiers</p>
        </div>
      ) : applications.length === 0 ? (
        <div className="py-16 px-6 text-center space-y-4 bg-ledger-surface rounded-xl border border-hairline shadow-card">
          <div className="space-y-1">
            <h2 className="text-base font-medium text-ink-primary">No applications on record</h2>
            <p className="text-sm text-ink-secondary max-w-md mx-auto">
              Submit an application using your digital wallet, utility, and gig platform history to receive a trust score.
            </p>
          </div>
          <Link
            to="/apply"
            className="h-9 px-4 inline-flex items-center gap-2 text-[13px] font-medium rounded-lg bg-accent text-white hover:bg-accent-hover transition-colors duration-150"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>Start application</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Applications List (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-sm font-medium text-ink-primary">Applications</h2>
              <span className="text-xs font-mono text-ink-muted tabular">
                {applications.length}
              </span>
            </div>
            <div className="space-y-2">
              {applications.map((app) => {
                const appId = app._id || app.id;
                const isSelected =
                  selectedApp && (selectedApp._id === appId || selectedApp.id === appId);
                const score = app.aiResults?.trustScore ?? 0;

                return (
                  <button
                    key={appId}
                    type="button"
                    onClick={() => setSelectedApp(app)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors duration-150 ease-ledger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${
                      isSelected
                        ? 'border-accent bg-ledger-surface shadow-card'
                        : 'border-hairline bg-ledger-surface/70 hover:bg-ledger-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono text-xs text-ink-muted tabular">
                        {formatDossierId(appId)}
                      </span>
                      <StatusIndicator status={app.status} />
                    </div>
                    <div className="text-base font-mono font-medium tabular text-ink-primary">
                      {formatCurrency(app.applicantSnapshot?.requestedLoanAmount)}
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs text-ink-secondary mt-2">
                      <span className="truncate">
                        {app.applicantSnapshot?.loanPurpose || 'Working capital'}
                      </span>
                      <span className="font-mono tabular text-ink-primary shrink-0">
                        {score}/100
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Application Detail (8 cols) */}
          {selectedApp && (
            <div className="lg:col-span-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <ScoreGauge
                  score={selectedApp.aiResults?.trustScore ?? 0}
                  tier={selectedApp.aiResults?.creditTier ?? 'FAIR'}
                  size={192}
                />

                <div className="bg-ledger-surface p-6 rounded-xl border border-hairline shadow-card flex flex-col justify-between space-y-4">
                  <div className="space-y-4">
                    <h2 className="text-[15px] font-medium text-ink-primary">
                      Application summary
                    </h2>
                    <dl className="divide-y divide-hairline text-[13px]">
                      <div className="flex justify-between items-center py-3 first:pt-0">
                        <dt className="text-ink-muted">Status</dt>
                        <dd>
                          <StatusIndicator status={selectedApp.status} />
                        </dd>
                      </div>
                      <div className="flex justify-between items-center py-3">
                        <dt className="text-ink-muted">Requested principal</dt>
                        <dd className="font-mono font-medium tabular text-ink-primary">
                          {formatCurrency(selectedApp.applicantSnapshot?.requestedLoanAmount)}
                        </dd>
                      </div>
                      <div className="flex justify-between items-center py-3">
                        <dt className="text-ink-muted">Default probability</dt>
                        <dd className="font-mono tabular text-ink-primary">
                          {((selectedApp.aiResults?.defaultProbability ?? 0) * 100).toFixed(1)}%
                        </dd>
                      </div>
                      <div className="flex justify-between items-center py-3 last:pb-0">
                        <dt className="text-ink-muted">Last updated</dt>
                        <dd className="font-mono text-xs tabular text-ink-secondary">
                          {selectedApp.updatedAt
                            ? new Date(selectedApp.updatedAt).toLocaleDateString()
                            : 'Pending'}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {selectedApp.officerNotes && (
                    <div className="p-3 rounded-lg bg-ledger-bg border border-hairline text-xs space-y-1">
                      <div className="font-medium text-ink-primary">Loan officer note</div>
                      <p className="text-ink-secondary leading-relaxed">
                        {selectedApp.officerNotes}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Risk Assessment Memo */}
              <section className="bg-ledger-surface p-6 rounded-xl border border-hairline shadow-card space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-hairline">
                  <h2 className="text-[15px] font-medium text-ink-primary">
                    Underwriting assessment
                  </h2>
                  <span className="text-xs font-mono text-ink-muted">
                    {selectedApp.aiResults?.llmModelUsed || 'Google Gemini 2.5 Flash'}
                  </span>
                </div>
                <div className="border-l-2 border-accent pl-4 text-sm leading-relaxed text-ink-primary">
                  {selectedApp.aiResults?.riskAssessmentReport}
                </div>
              </section>

              {/* SHAP Chart */}
              <section className="bg-ledger-surface p-6 rounded-xl border border-hairline shadow-card">
                <ShapChart shapData={selectedApp.aiResults?.shapValues || []} />
              </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
