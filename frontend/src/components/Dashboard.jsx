import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiUrl } from '../config/api';
import {
  StatusIndicator,
  ScoreScaleBar,
  formatCurrency,
  formatDossierId,
  formatLivelihood,
} from './LedgerPrimitives';
import {
  Search,
  Plus,
  Database,
  AlertCircle,
  ChevronRight,
} from 'lucide-react';

export default function Dashboard() {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [tierFilter, setTierFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('recent');

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const res = await fetch(apiUrl('/api/applications'), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (res.status === 503) {
        setErrorMessage(data.error || 'MongoDB is currently unavailable.');
        setApplications([]);
        return;
      }

      if (data.success && Array.isArray(data.data)) {
        setApplications(data.data);
      } else {
        setErrorMessage(data.error || 'Unable to load application records.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Unable to reach the backend service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchApplications();
    }
  }, [token]);

  const handleSeedDemoData = async () => {
    try {
      setIsSeeding(true);
      setErrorMessage(null);
      const res = await fetch(apiUrl('/api/applications/seed'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setApplications((prev) => [...data.data, ...prev]);
      } else {
        setErrorMessage(data.error || 'Unable to seed sample profiles.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Unable to seed sample profiles.');
    } finally {
      setIsSeeding(false);
    }
  };

  // Portfolio metrics
  const totalApps = applications.length;
  const avgTrustScore =
    totalApps > 0
      ? Math.round(applications.reduce((acc, a) => acc + (a.aiResults?.trustScore ?? 0), 0) / totalApps)
      : 0;
  const pendingCount = applications.filter(
    (a) => a.status === 'PENDING' || a.status === 'MANUAL_REVIEW'
  ).length;
  const highRiskCount = applications.filter(
    (a) => a.aiResults?.creditTier === 'HIGH_RISK'
  ).length;
  const approvedCount = applications.filter((a) => a.status === 'APPROVED').length;

  // Tier counts for proportional portfolio strip
  const tierCounts = {
    EXCELLENT: applications.filter((a) => a.aiResults?.creditTier === 'EXCELLENT').length,
    GOOD: applications.filter((a) => a.aiResults?.creditTier === 'GOOD').length,
    FAIR: applications.filter((a) => a.aiResults?.creditTier === 'FAIR').length,
    HIGH_RISK: highRiskCount,
  };

  // Filter & Search
  const filteredApps = applications.filter((app) => {
    const query = searchTerm.trim().toLowerCase();
    const nameMatch =
      !query ||
      app.applicantSnapshot?.fullName?.toLowerCase().includes(query) ||
      app.applicantSnapshot?.email?.toLowerCase().includes(query) ||
      formatDossierId(app._id || app.id).toLowerCase().includes(query);
    const statusMatch = statusFilter === 'ALL' || app.status === statusFilter;
    const tierMatch = tierFilter === 'ALL' || app.aiResults?.creditTier === tierFilter;
    return nameMatch && statusMatch && tierMatch;
  });

  const sortedApps = [...filteredApps].sort((a, b) => {
    if (sortBy === 'score_desc') {
      return (b.aiResults?.trustScore ?? 0) - (a.aiResults?.trustScore ?? 0);
    }
    if (sortBy === 'score_asc') {
      return (a.aiResults?.trustScore ?? 0) - (b.aiResults?.trustScore ?? 0);
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const statusTabs = [
    { key: 'ALL', label: 'All' },
    { key: 'PENDING', label: 'Pending' },
    { key: 'MANUAL_REVIEW', label: 'Under review' },
    { key: 'APPROVED', label: 'Approved' },
    { key: 'REJECTED', label: 'Declined' },
  ];

  return (
    <div className="space-y-6 pb-12 animate-enter">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-medium text-ink-primary leading-tight">
            Underwriting queue
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Alternative credit dossiers scored from digital wallet, utility, and gig telemetry
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSeedDemoData}
            disabled={isSeeding}
            className="h-9 px-4 inline-flex items-center gap-2 text-[13px] font-medium rounded-lg bg-ledger-surface border border-hairline text-ink-primary hover:bg-ledger-raised transition-colors duration-150 ease-ledger active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
          >
            <Database className="w-4 h-4 text-ink-muted" strokeWidth={1.5} />
            <span>{isSeeding ? 'Seeding profiles' : 'Seed sample profiles'}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/apply')}
            className="h-9 px-4 inline-flex items-center gap-2 text-[13px] font-medium rounded-lg bg-accent text-white hover:bg-accent-hover transition-colors duration-150 ease-ledger active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>New intake</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 rounded-xl bg-signal-cautionSoft border border-signal-caution/25 text-sm text-ink-primary flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-signal-caution shrink-0 mt-0.5" strokeWidth={1.5} />
          <div className="space-y-1">
            <div className="font-medium">{errorMessage}</div>
            <p className="text-xs text-ink-secondary">
              Verify MONGODB_URI and Atlas network access settings if the database remains unreachable.
            </p>
          </div>
        </div>
      )}

      {/* Portfolio Ledger Strip: Numbers only + proportional tier bar */}
      <div className="bg-ledger-surface rounded-xl border border-hairline shadow-card overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-hairline">
          <div className="p-5 space-y-2">
            <div className="text-xs text-ink-muted">Evaluated dossiers</div>
            <div className="text-[28px] leading-none font-medium font-mono tabular text-ink-primary">
              {totalApps}
            </div>
            <div className="text-xs text-ink-muted tabular">
              {approvedCount} approved in ledger
            </div>
          </div>

          <div className="p-5 space-y-2">
            <div className="text-xs text-ink-muted">Mean trust score</div>
            <div className="flex items-baseline gap-1">
              <span className="text-[28px] leading-none font-medium font-mono tabular text-ink-primary">
                {avgTrustScore}
              </span>
              <span className="text-xs font-mono text-ink-muted tabular">/100</span>
            </div>
            <div className="text-xs text-ink-muted">
              Across all active files
            </div>
          </div>

          <div className="p-5 space-y-2">
            <div className="text-xs text-ink-muted">Awaiting review</div>
            <div className="text-[28px] leading-none font-medium font-mono tabular text-signal-caution">
              {pendingCount}
            </div>
            <div className="text-xs text-ink-muted tabular">
              {totalApps > 0
                ? `${Math.round((pendingCount / totalApps) * 100)}% of queue`
                : 'No pending files'}
            </div>
          </div>

          <div className="p-5 space-y-2">
            <div className="text-xs text-ink-muted">High risk flagged</div>
            <div className="text-[28px] leading-none font-medium font-mono tabular text-signal-risk">
              {highRiskCount}
            </div>
            <div className="text-xs text-ink-muted tabular">
              Default risk above 50%
            </div>
          </div>
        </div>

        {/* Proportional Tier Distribution Bar */}
        {totalApps > 0 && (
          <div className="px-5 py-3 bg-ledger-bg border-t border-hairline flex flex-col sm:flex-row sm:items-center gap-3">
            <span className="text-xs text-ink-muted shrink-0">Tier mix</span>
            <div className="flex-1 h-2 bg-ledger-subtle rounded-full overflow-hidden flex gap-px">
              {tierCounts.EXCELLENT > 0 && (
                <div
                  style={{ width: `${(tierCounts.EXCELLENT / totalApps) * 100}%` }}
                  className="bg-signal-positive h-full"
                  title={`Prime: ${tierCounts.EXCELLENT}`}
                />
              )}
              {tierCounts.GOOD > 0 && (
                <div
                  style={{ width: `${(tierCounts.GOOD / totalApps) * 100}%` }}
                  className="bg-accent h-full opacity-70"
                  title={`Good: ${tierCounts.GOOD}`}
                />
              )}
              {tierCounts.FAIR > 0 && (
                <div
                  style={{ width: `${(tierCounts.FAIR / totalApps) * 100}%` }}
                  className="bg-signal-caution h-full"
                  title={`Fair: ${tierCounts.FAIR}`}
                />
              )}
              {tierCounts.HIGH_RISK > 0 && (
                <div
                  style={{ width: `${(tierCounts.HIGH_RISK / totalApps) * 100}%` }}
                  className="bg-signal-risk h-full"
                  title={`High risk: ${tierCounts.HIGH_RISK}`}
                />
              )}
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-ink-secondary font-mono tabular">
              <span>Prime {tierCounts.EXCELLENT}</span>
              <span>Good {tierCounts.GOOD}</span>
              <span>Fair {tierCounts.FAIR}</span>
              <span>High risk {tierCounts.HIGH_RISK}</span>
            </div>
          </div>
        )}
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search"
            aria-label="Search borrowers"
            className="w-full h-9 text-sm pl-9 pr-3 rounded-lg bg-ledger-surface border border-hairline text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition-colors duration-150"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status Tabs */}
          <div className="inline-flex items-center p-1 rounded-lg bg-ledger-raised border border-hairline text-[13px]">
            {statusTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`h-7 px-3 rounded-md transition-colors duration-150 ease-ledger ${
                  statusFilter === tab.key
                    ? 'bg-ledger-surface text-ink-primary font-medium shadow-card'
                    : 'text-ink-secondary hover:text-ink-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tier Select */}
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            aria-label="Filter by credit tier"
            className="h-9 px-3 text-[13px] rounded-lg border border-hairline bg-ledger-surface text-ink-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition-colors duration-150"
          >
            <option value="ALL">All tiers</option>
            <option value="EXCELLENT">Prime</option>
            <option value="GOOD">Good</option>
            <option value="FAIR">Fair</option>
            <option value="HIGH_RISK">High risk</option>
          </select>

          {/* Sort Select */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort applications"
            className="h-9 px-3 text-[13px] rounded-lg border border-hairline bg-ledger-surface text-ink-primary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 transition-colors duration-150"
          >
            <option value="recent">Newest first</option>
            <option value="score_desc">Highest score</option>
            <option value="score_asc">Lowest score</option>
          </select>
        </div>
      </div>

      {/* Main Queue Table */}
      <div className="bg-ledger-surface rounded-xl border border-hairline shadow-card overflow-hidden">
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-5 h-5 border-2 border-ink-primary/20 border-t-accent rounded-full animate-spin mx-auto" />
            <p className="text-sm text-ink-muted">Loading underwriting dossiers</p>
          </div>
        ) : sortedApps.length === 0 ? (
          <div className="py-16 px-6 text-center space-y-3">
            <p className="text-sm font-medium text-ink-primary">No dossiers in queue</p>
            <p className="text-xs text-ink-muted max-w-sm mx-auto">
              {searchTerm || statusFilter !== 'ALL' || tierFilter !== 'ALL'
                ? 'Adjust the search term or filters to view matching files'
                : 'Start a new borrower intake or seed sample profiles to populate the queue'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-ledger-bg border-b border-hairline text-xs font-medium text-ink-muted">
                  <th className="py-3 px-4 font-medium">Dossier</th>
                  <th className="py-3 px-4 font-medium">Borrower</th>
                  <th className="py-3 px-4 font-medium">Livelihood</th>
                  <th className="py-3 px-4 font-medium text-right">Principal</th>
                  <th className="py-3 px-4 font-medium">Trust score</th>
                  <th className="py-3 px-4 font-medium text-right">Default risk</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right w-10">
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {sortedApps.map((app) => {
                  const appId = app._id || app.id;
                  const snap = app.applicantSnapshot || {};
                  const ai = app.aiResults || {};
                  const trustScore = ai.trustScore ?? 0;
                  const tier = ai.creditTier ?? 'FAIR';
                  const prob = ai.defaultProbability ?? 0;

                  const openRecord = () => navigate(`/applications/${appId}`);

                  return (
                    <tr
                      key={appId}
                      tabIndex={0}
                      onClick={openRecord}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openRecord();
                        }
                      }}
                      className="hover:bg-ledger-bg focus-visible:bg-ledger-raised focus-visible:outline-none transition-colors duration-150 ease-ledger cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono text-xs text-ink-muted tabular whitespace-nowrap">
                        {formatDossierId(appId)}
                      </td>

                      <td className="py-3 px-4">
                        <div className="text-sm font-medium text-ink-primary leading-snug">
                          {snap.fullName || 'Unnamed applicant'}
                        </div>
                        <div className="text-xs text-ink-muted font-mono">
                          {snap.email || snap.phone}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-[13px] text-ink-secondary whitespace-nowrap">
                        {formatLivelihood(snap.employmentType)}
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-[13px] font-medium text-ink-primary tabular whitespace-nowrap">
                        {formatCurrency(snap.requestedLoanAmount)}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <ScoreScaleBar score={trustScore} tier={tier} compact />
                      </td>

                      <td className="py-3 px-4 text-right font-mono text-[13px] text-ink-secondary tabular whitespace-nowrap">
                        {(prob * 100).toFixed(1)}%
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <StatusIndicator status={app.status} />
                      </td>

                      <td className="py-3 px-4 text-right">
                        <ChevronRight
                          className="w-4 h-4 text-ink-muted inline-block"
                          strokeWidth={1.5}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
