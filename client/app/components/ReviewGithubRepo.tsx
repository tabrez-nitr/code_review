"use client";

import axios from "axios";
import React, { useEffect, useState } from "react";

interface ReviewIssue {
  title: string;
  description: string;
  severity: string;
  file: string | null;
  suggestion: string;
}

interface CodeReviewData {
  summary: string;
  score: number;
  issues: ReviewIssue[];
}

const severityOrder: Record<string, number> = {
  critical: 1,
  high: 2,
  medium: 3,
  low: 4,
};

const SEVERITY_STYLES: Record<
  string,
  { badge: string; bar: string; dot: string }
> = {
  critical: {
    badge: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-500/25",
    bar: "bg-rose-500",
    dot: "bg-rose-400",
  },
  high: {
    badge: "bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/25",
    bar: "bg-orange-500",
    dot: "bg-orange-400",
  },
  medium: {
    badge: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/25",
    bar: "bg-amber-500",
    dot: "bg-amber-400",
  },
  low: {
    badge: "bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/25",
    bar: "bg-sky-500",
    dot: "bg-sky-400",
  },
};

const DEFAULT_SEVERITY = {
  badge: "bg-white/5 text-[var(--text-secondary)] ring-1 ring-white/10",
  bar: "bg-[var(--text-muted)]",
  dot: "bg-[var(--text-muted)]",
};

function getSeverity(severity: string) {
  return SEVERITY_STYLES[severity.toLowerCase()] ?? DEFAULT_SEVERITY;
}

function getScoreMeta(score: number) {
  if (score >= 8) {
    return {
      label: "Secure",
      color: "var(--success)",
      text: "text-emerald-400",
      chip: "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20",
    };
  }
  if (score >= 5) {
    return {
      label: "Needs Work",
      color: "var(--warning)",
      text: "text-amber-400",
      chip: "bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20",
    };
  }
  return {
    label: "At Risk",
    color: "var(--danger)",
    text: "text-rose-400",
    chip: "bg-rose-500/10 text-rose-400 ring-1 ring-rose-500/20",
  };
}

function ReviewGithubRepo() {
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reviewData, setReviewData] = useState<CodeReviewData | null>(null);
  const [expandedIssue, setExpandedIssue] = useState<number | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>("All");
  const [mounted, setMounted] = useState(false);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl.trim()) return;

    setLoading(true);
    setError(null);
    setReviewData(null);
    setExpandedIssue(null);

    try {
      const response = await axios.post(`${apiBaseUrl}/review`, {
        path: repoUrl,
      });
      setReviewData(response.data);
    } catch (err: unknown) {
      console.error(err);
      const axiosErr = err as {
        response?: { data?: { detail?: string; message?: string } };
      };
      setError(
        axiosErr.response?.data?.detail ||
          axiosErr.response?.data?.message ||
          "Failed to connect to the backend reviewer. Make sure the server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const sortedIssues = reviewData
    ? [...reviewData.issues].sort((a, b) => {
        const orderA = severityOrder[a.severity.toLowerCase()] || 99;
        const orderB = severityOrder[b.severity.toLowerCase()] || 99;
        return orderA - orderB;
      })
    : [];

  const filteredIssues =
    filterSeverity === "All"
      ? sortedIssues
      : sortedIssues.filter(
          (issue) =>
            issue.severity.toLowerCase() === filterSeverity.toLowerCase()
        );

  const counts = reviewData?.issues.reduce<Record<string, number>>(
    (acc, issue) => {
      const sev = issue.severity.toLowerCase();
      acc[sev] = (acc[sev] || 0) + 1;
      acc.all = (acc.all || 0) + 1;
      return acc;
    },
    { all: 0, critical: 0, high: 0, medium: 0, low: 0 }
  ) || { all: 0, critical: 0, high: 0, medium: 0, low: 0 };

  const scoreMeta = reviewData ? getScoreMeta(reviewData.score) : null;
  const ringR = 54;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = reviewData
    ? ringC * (1 - reviewData.score / 10)
    : ringC;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header
        className={`sticky top-0 z-50 border-b border-[var(--border)]/80 bg-[var(--bg)]/70 backdrop-blur-xl ${
          mounted ? "animate-fade-down" : "opacity-0"
        }`}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)] shadow-lg shadow-[var(--accent-glow)]">
              <svg
                className="h-4 w-4 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            </div>
            <div className="leading-tight">
              <p className="text-sm font-semibold tracking-tight text-[var(--text)]">
                Code Reviewer
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                AI Security Analysis
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[10px] text-[var(--text-muted)]">
            v1.0
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {/* Hero + Form */}
        <section
          className={`mx-auto mb-12 max-w-2xl text-center ${
            mounted ? "animate-fade-up" : "opacity-0"
          }`}
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs text-[var(--text-secondary)]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
            </span>
            Static + LLM analysis
          </div>

          <h1 className="mb-3 text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
            Review your repository
          </h1>
          <p className="mx-auto mb-8 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            Paste a local path or git URL. We scan for security risks and
            surface clear, actionable fixes.
          </p>

          <form onSubmit={handleFormSubmit} className="group relative">
            <div
              className={`absolute -inset-px rounded-2xl bg-gradient-to-r from-[var(--accent)]/40 via-[var(--accent)]/10 to-[var(--accent)]/40 opacity-0 transition-opacity duration-500 group-focus-within:opacity-100 ${
                loading ? "opacity-100 animate-glow" : ""
              }`}
            />
            <div className="relative flex flex-col gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-1.5 shadow-[var(--shadow)] transition-colors sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-2.5 px-3">
                <svg
                  className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                  />
                </svg>
                <input
                  id="repo-url-input"
                  type="text"
                  placeholder="path/to/repo or https://github.com/…"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  className="w-full bg-transparent py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none disabled:opacity-50"
                  required
                  disabled={loading}
                />
              </div>
              <button
                id="submit-review-btn"
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-[var(--accent-glow)] transition-all duration-200 hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
              >
                {loading ? (
                  <>
                    <svg
                      className="h-4 w-4 animate-spin-slow"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="3"
                      />
                      <path
                        className="opacity-90"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Analyzing
                  </>
                ) : (
                  <>
                    Analyze
                    <svg
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M14 5l7 7m0 0l-7 7m7-7H3"
                      />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Loading */}
        {loading && (
          <div className="mx-auto max-w-md animate-scale-in">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center shadow-[var(--shadow)]">
              <div className="relative mx-auto mb-6 h-14 w-14">
                <div className="absolute inset-0 rounded-full border-2 border-[var(--border)]" />
                <div className="absolute inset-0 animate-spin-slow rounded-full border-2 border-transparent border-t-[var(--accent)]" />
                <div className="absolute inset-2 animate-float rounded-full bg-[var(--accent-soft)]" />
              </div>
              <h3 className="mb-1.5 text-base font-medium text-[var(--text)]">
                Scanning repository
              </h3>
              <p className="mb-6 text-sm text-[var(--text-secondary)]">
                Parsing files, scoring risks, and drafting mitigations…
              </p>
              <div className="h-1 overflow-hidden rounded-full bg-[var(--border)]">
                <div className="h-full w-full shimmer rounded-full" />
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="mx-auto max-w-md animate-scale-in">
            <div className="flex gap-3 rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-medium text-rose-300">
                  Analysis failed
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {reviewData && !loading && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Sidebar: score + summary */}
            <aside className="space-y-4 lg:col-span-4">
              {/* Score card */}
              <div className="animate-fade-up rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow)]">
                <p className="mb-5 text-center text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  Security score
                </p>
                <div className="relative mx-auto mb-5 h-36 w-36">
                  <svg
                    className="h-full w-full -rotate-90"
                    viewBox="0 0 120 120"
                    style={
                      {
                        "--ring-circumference": ringC,
                        "--ring-offset": ringOffset,
                      } as React.CSSProperties
                    }
                  >
                    <circle
                      cx="60"
                      cy="60"
                      r={ringR}
                      fill="none"
                      stroke="var(--border)"
                      strokeWidth="8"
                    />
                    <circle
                      className="animate-draw-ring"
                      cx="60"
                      cy="60"
                      r={ringR}
                      fill="none"
                      stroke={scoreMeta?.color}
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={ringC}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      className={`animate-count text-4xl font-semibold tabular-nums ${scoreMeta?.text}`}
                    >
                      {reviewData.score}
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      / 10
                    </span>
                  </div>
                </div>
                <div className="flex justify-center">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${scoreMeta?.chip}`}
                  >
                    {scoreMeta?.label}
                  </span>
                </div>
              </div>

              {/* Summary */}
              <div className="animate-fade-up delay-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow)]">
                <div className="mb-4 flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                    <svg
                      className="h-3.5 w-3.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <h2 className="text-sm font-medium text-[var(--text)]">
                    Summary
                  </h2>
                </div>
                <ul className="space-y-3">
                  {reviewData.summary
                    .split("\n")
                    .filter((line) => line.trim())
                    .map((point, index) => {
                      const cleanPoint = point
                        .replace(/^[\s*\-•]+/g, "")
                        .trim();
                      return (
                        <li
                          key={index}
                          className="flex gap-2.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                        >
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
                          <span>{cleanPoint}</span>
                        </li>
                      );
                    })}
                </ul>
              </div>

              {/* Quick stats */}
              <div className="animate-fade-up delay-3 grid grid-cols-2 gap-3">
                {(
                  [
                    ["Critical", counts.critical, "text-rose-400"],
                    ["High", counts.high, "text-orange-400"],
                    ["Medium", counts.medium, "text-amber-400"],
                    ["Low", counts.low, "text-sky-400"],
                  ] as const
                ).map(([label, count, color], i) => (
                  <div
                    key={label}
                    className={`rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 delay-${i + 4}`}
                  >
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {label}
                    </p>
                    <p className={`mt-0.5 text-xl font-semibold tabular-nums ${color}`}>
                      {count}
                    </p>
                  </div>
                ))}
              </div>
            </aside>

            {/* Issues list */}
            <section className="lg:col-span-8">
              <div className="animate-fade-up delay-1 mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-medium tracking-tight text-[var(--text)]">
                    Findings
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {filteredIssues.length} of {sortedIssues.length} shown
                  </p>
                </div>

                <div className="flex flex-wrap gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-1">
                  {["All", "Critical", "High", "Medium", "Low"].map((tab) => {
                    const isActive = filterSeverity === tab;
                    const tabLower = tab.toLowerCase();
                    const count =
                      tabLower === "all" ? counts.all : counts[tabLower] || 0;
                    return (
                      <button
                        key={tab}
                        id={`filter-tab-${tab.toLowerCase()}`}
                        type="button"
                        onClick={() => {
                          setFilterSeverity(tab);
                          setExpandedIssue(null);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-[var(--surface-hover)] text-[var(--text)] shadow-sm ring-1 ring-[var(--border)]"
                            : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                        }`}
                      >
                        {tab}
                        {count > 0 && (
                          <span
                            className={`rounded-md px-1.5 py-px text-[10px] tabular-nums ${
                              isActive
                                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                                : "bg-[var(--surface)] text-[var(--text-muted)]"
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {filteredIssues.length === 0 ? (
                <div className="animate-scale-in flex flex-col items-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)]/50 px-6 py-16 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                    <svg
                      className="h-6 w-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-sm font-medium text-[var(--text)]">
                    No issues in this filter
                  </h3>
                  <p className="mt-1 max-w-xs text-xs text-[var(--text-muted)]">
                    Nothing matched severity &ldquo;{filterSeverity}&rdquo;.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredIssues.map((issue, index) => {
                    const isExpanded = expandedIssue === index;
                    const sev = getSeverity(issue.severity);
                    const delayClass =
                      index < 8 ? `delay-${index + 1}` : "";

                    return (
                      <article
                        key={`${issue.title}-${index}`}
                        id={`issue-card-${index}`}
                        className={`animate-fade-up group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition-all duration-300 hover:border-[var(--border)] hover:bg-[var(--surface-hover)] ${delayClass}`}
                      >
                        <div className="flex">
                          <div
                            className={`w-1 shrink-0 self-stretch ${sev.bar} transition-all duration-300 ${
                              isExpanded ? "opacity-100" : "opacity-70"
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <button
                              id={`issue-header-btn-${index}`}
                              type="button"
                              onClick={() =>
                                setExpandedIssue(isExpanded ? null : index)
                              }
                              className="flex w-full items-start gap-3 p-4 text-left sm:p-5"
                            >
                              <div className="min-w-0 flex-1 space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${sev.badge}`}
                                  >
                                    {issue.severity}
                                  </span>
                                  {issue.file && (
                                    <span className="inline-flex max-w-full items-center gap-1 truncate rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                                      <svg
                                        className="h-3 w-3 shrink-0"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="2"
                                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                        />
                                      </svg>
                                      {issue.file}
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-sm font-medium leading-snug text-[var(--text)] sm:text-[15px]">
                                  {issue.title}
                                </h3>
                              </div>
                              <div
                                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-muted)] transition-transform duration-300 ${
                                  isExpanded ? "rotate-180" : ""
                                }`}
                              >
                                <svg
                                  className="h-4 w-4"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M19 9l-7 7-7-7"
                                  />
                                </svg>
                              </div>
                            </button>

                            {isExpanded && (
                              <div className="animate-accordion border-t border-[var(--border)] bg-[var(--bg-elevated)]/60 px-4 py-4 sm:px-5">
                                <div className="space-y-4">
                                  <div>
                                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
                                      Description
                                    </p>
                                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                                      {issue.description}
                                    </p>
                                  </div>

                                  {issue.suggestion && (
                                    <div className="rounded-xl border border-[var(--accent)]/15 bg-[var(--accent-soft)] p-4">
                                      <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
                                        <svg
                                          className="h-3.5 w-3.5"
                                          fill="none"
                                          stroke="currentColor"
                                          viewBox="0 0 24 24"
                                        >
                                          <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                                          />
                                        </svg>
                                        Suggestion
                                      </p>
                                      <pre className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs leading-relaxed text-[var(--text-secondary)]">
                                        {issue.suggestion}
                                      </pre>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Empty state hint when idle */}
        {!reviewData && !loading && !error && (
          <div
            className={`mx-auto mt-4 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3 ${
              mounted ? "animate-fade-up delay-3" : "opacity-0"
            }`}
          >
            {[
              {
                title: "Paste a path",
                desc: "Local folder or git remote URL",
                icon: (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.75"
                    d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                  />
                ),
              },
              {
                title: "Run analysis",
                desc: "Static checks + LLM review",
                icon: (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.75"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                ),
              },
              {
                title: "Fix issues",
                desc: "Prioritized findings & fixes",
                icon: (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.75"
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                ),
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)]/60 p-4 text-left transition-colors duration-300 hover:bg-[var(--surface)]"
              >
                <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    {item.icon}
                  </svg>
                </div>
                <p className="text-sm font-medium text-[var(--text)]">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-[var(--border)]/60 py-5 text-center text-[11px] text-[var(--text-muted)]">
        AI Code Reviewer · Automated security analysis
      </footer>
    </div>
  );
}

export default ReviewGithubRepo;
