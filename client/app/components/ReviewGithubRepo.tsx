"use client";

import axios from "axios";
import React, { useEffect, useState, useCallback } from "react";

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
  { badge: string; bar: string; dot: string; label: string }
> = {
  critical: {
    badge:
      "bg-[#ff5555]/15 text-[#ff5555] ring-1 ring-[#ff5555]/25 font-mono uppercase",
    bar: "severity-bar-critical",
    dot: "bg-[#ff5555]",
    label: "CRIT",
  },
  high: {
    badge:
      "bg-[#ffb86c]/15 text-[#ffb86c] ring-1 ring-[#ffb86c]/25 font-mono uppercase",
    bar: "severity-bar-high",
    dot: "bg-[#ffb86c]",
    label: "HIGH",
  },
  medium: {
    badge:
      "bg-[#f1fa8c]/15 text-[#f1fa8c] ring-1 ring-[#f1fa8c]/25 font-mono uppercase",
    bar: "severity-bar-medium",
    dot: "bg-[#f1fa8c]",
    label: "MED",
  },
  low: {
    badge:
      "bg-[#8be9fd]/15 text-[#8be9fd] ring-1 ring-[#8be9fd]/25 font-mono uppercase",
    bar: "severity-bar-low",
    dot: "bg-[#8be9fd]",
    label: "LOW",
  },
};

const DEFAULT_SEVERITY = {
  badge:
    "bg-white/5 text-[var(--text-secondary)] ring-1 ring-white/10 font-mono uppercase",
  bar: "bg-[var(--text-muted)]",
  dot: "bg-[var(--text-muted)]",
  label: "???",
};

function getSeverity(severity: string) {
  return SEVERITY_STYLES[severity.toLowerCase()] ?? DEFAULT_SEVERITY;
}

function getScoreMeta(score: number) {
  if (score >= 8) {
    return {
      label: "SECURE",
      color: "var(--success)",
      text: "text-[#50fa7b]",
      chip: "bg-[#50fa7b]/10 text-[#50fa7b] ring-1 ring-[#50fa7b]/20 font-mono",
    };
  }
  if (score >= 5) {
    return {
      label: "NEEDS_WORK",
      color: "var(--warning)",
      text: "text-[#f1fa8c]",
      chip: "bg-[#f1fa8c]/10 text-[#f1fa8c] ring-1 ring-[#f1fa8c]/20 font-mono",
    };
  }
  return {
    label: "AT_RISK",
    color: "var(--danger)",
    text: "text-[#ff5555]",
    chip: "bg-[#ff5555]/10 text-[#ff5555] ring-1 ring-[#ff5555]/20 font-mono",
  };
}

// Simulated terminal log lines during loading
const LOADING_LINES = [
  "$ code-reviewer --analyze",
  "→ Cloning repository...",
  "→ Scanning file tree...",
  "→ Running static analysis...",
  "→ Invoking LLM review engine...",
  "→ Scoring security posture...",
  "→ Generating mitigations...",
];

function ReviewGithubRepo() {
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reviewData, setReviewData] = useState<CodeReviewData | null>(null);
  const [expandedIssue, setExpandedIssue] = useState<number | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>("All");
  const [mounted, setMounted] = useState(false);
  const [loadingLines, setLoadingLines] = useState<string[]>([]);

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Animate terminal log lines during loading
  useEffect(() => {
    if (!loading) {
      setLoadingLines([]);
      return;
    }

    setLoadingLines([LOADING_LINES[0]]);
    const interval = setInterval(() => {
      setLoadingLines((prev) => {
        if (prev.length >= LOADING_LINES.length) {
          return prev;
        }
        return [...prev, LOADING_LINES[prev.length]];
      });
    }, 800);

    return () => clearInterval(interval);
  }, [loading]);

  const handleFormSubmit = useCallback(
    async (e: React.FormEvent) => {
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
    },
    [repoUrl, apiBaseUrl]
  );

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
    <div className="min-h-screen flex flex-col font-mono">
      {/* ═══ Header ═══ */}
      <header
        className={`sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md ${
          mounted ? "animate-fade-down" : "opacity-0"
        }`}
      >
        <div className="mx-auto flex h-12 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="text-[var(--terminal-green)] text-sm">⚡</span>
            <span className="text-sm font-semibold tracking-wider text-[var(--text)] uppercase">
              Repo Reviewer
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--terminal-green)] opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--terminal-green)]" />
              </span>
              online
            </span>
            <span className="rounded border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] text-[var(--text-muted)] tracking-wider">
              v1.0
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-16">
        {/* ═══ Hero + Form ═══ */}
        <section
          className={`mx-auto mb-14 max-w-2xl text-center ${
            mounted ? "animate-fade-up" : "opacity-0"
          }`}
        >
          {/* Lightning + ASCII Title */}
          <div className="mb-2 text-[var(--terminal-green)] text-lg">⚡</div>
          <h1 className="ascii-title mb-4">
            REPO
            <br />
            REVIEWER
          </h1>

          <p className="ascii-subtitle mb-6">
            A curated, AI-powered code security analyzer.
          </p>

          {/* Category Tags */}
          <div className="category-tags mb-10">
            <span className="text-[var(--text-secondary)]">security</span>
            <span className="separator">·</span>
            <span className="text-[var(--text-secondary)]">analysis</span>
            <span className="separator">·</span>
            <span className="text-[var(--text-secondary)]">ai</span>
            <span className="separator">·</span>
            <span className="text-[var(--text-secondary)]">review</span>
          </div>

          {/* Terminal Search Input */}
          <form onSubmit={handleFormSubmit} className="group">
            <fieldset className="terminal-fieldset">
              <legend>Search</legend>
              <div className="flex items-center gap-3 px-4 py-3">
                <span className="prompt text-[var(--terminal-green)] text-base font-bold select-none">
                  ›
                </span>
                <input
                  id="repo-url-input"
                  type="text"
                  placeholder="Paste a repo path or GitHub URL…"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  className="w-full bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none disabled:opacity-50 font-mono"
                  required
                  disabled={loading}
                />
                {loading && (
                  <div className="h-4 w-4 shrink-0 animate-spin-slow rounded-full border-2 border-transparent border-t-[var(--accent)]" />
                )}
              </div>
            </fieldset>

            {/* Submit button (only shows when there's input) */}
            {repoUrl.trim() && !loading && (
              <button
                id="submit-review-btn"
                type="submit"
                className="mt-3 inline-flex items-center gap-2 rounded border border-[var(--accent-dim)] bg-[var(--accent)]/10 px-5 py-2 text-xs font-medium text-[var(--accent)] tracking-wider uppercase transition-all duration-200 hover:bg-[var(--accent)]/20 hover:shadow-lg hover:shadow-[var(--accent-glow)] active:scale-[0.98]"
              >
                <span>↵</span> Analyze
              </button>
            )}
          </form>
        </section>

        {/* ═══ Loading ═══ */}
        {loading && (
          <div className="mx-auto max-w-2xl animate-scale-in">
            <div className="terminal-pane">
              <div className="terminal-pane-header">
                <span className="dot bg-[#ff5555]" />
                <span className="dot bg-[#f1fa8c]" />
                <span className="dot bg-[#50fa7b]" />
                <span className="ml-2 text-[var(--text-muted)]">
                  analysis — running
                </span>
              </div>
              <div className="terminal-pane-body space-y-1">
                {loadingLines.filter(Boolean).map((line, i) => (
                  <div
                    key={i}
                    className="animate-log-appear text-sm"
                    style={{ animationDelay: `${i * 0.05}s` }}
                  >
                    {line.startsWith("$") ? (
                      <span className="text-[var(--terminal-green)]">
                        {line}
                      </span>
                    ) : (
                      <span className="text-[var(--text-secondary)]">
                        {line}
                      </span>
                    )}
                  </div>
                ))}
                <div className="flex items-center gap-1 pt-1">
                  <span className="text-[var(--terminal-green)]">›</span>
                  <span className="h-4 w-2 bg-[var(--text-muted)] animate-cursor-blink" />
                </div>
              </div>
              <div className="border-t border-[var(--border)] px-4 py-2">
                <div className="h-0.5 overflow-hidden rounded-full bg-[var(--border)]">
                  <div className="h-full w-full shimmer-terminal rounded-full" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══ Error ═══ */}
        {error && !loading && (
          <div className="mx-auto max-w-2xl animate-scale-in">
            <div className="terminal-pane">
              <div className="terminal-pane-header">
                <span className="dot bg-[#ff5555]" />
                <span className="dot bg-[#f1fa8c]" />
                <span className="dot bg-[#50fa7b]" />
                <span className="ml-2">error</span>
              </div>
              <div className="terminal-pane-body">
                <p className="text-[#ff5555] text-sm mb-1 font-semibold">
                  ✗ Analysis failed
                </p>
                <p className="text-[var(--text-secondary)] text-sm leading-relaxed pl-4 border-l-2 border-[#ff5555]/30">
                  {error}
                </p>
                <p className="mt-3 text-[var(--text-muted)] text-xs">
                  <span className="text-[var(--text-secondary)]">hint:</span>{" "}
                  Check the server is running and try again.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ═══ Results ═══ */}
        {reviewData && !loading && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
            {/* ── Sidebar: Score + Summary ── */}
            <aside className="space-y-4 lg:col-span-4">
              {/* Score Pane */}
              <div className="animate-fade-up terminal-pane">
                <div className="terminal-pane-header">
                  <span className="dot bg-[var(--terminal-green)]" />
                  <span>security_score</span>
                </div>
                <div className="terminal-pane-body text-center">
                  <div className="relative mx-auto mb-4 h-32 w-32">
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
                        strokeWidth="6"
                      />
                      <circle
                        className="animate-draw-ring"
                        cx="60"
                        cy="60"
                        r={ringR}
                        fill="none"
                        stroke={scoreMeta?.color}
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={ringC}
                        strokeDashoffset={ringOffset}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span
                        className={`animate-count text-3xl font-bold tabular-nums ${scoreMeta?.text}`}
                      >
                        {reviewData.score}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)] tracking-wider">
                        / 10
                      </span>
                    </div>
                  </div>
                  <span
                    className={`inline-block rounded px-3 py-1 text-[10px] tracking-widest ${scoreMeta?.chip}`}
                  >
                    {scoreMeta?.label}
                  </span>
                </div>
              </div>

              {/* Summary Pane */}
              <div className="animate-fade-up delay-2 terminal-pane">
                <div className="terminal-pane-header">
                  <span className="dot bg-[var(--accent)]" />
                  <span>summary</span>
                </div>
                <div className="terminal-pane-body">
                  <ul className="space-y-2.5">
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
                            className="flex gap-2 text-xs leading-relaxed text-[var(--text-secondary)]"
                          >
                            <span className="text-[var(--accent)] shrink-0 select-none">
                              ▸
                            </span>
                            <span>{cleanPoint}</span>
                          </li>
                        );
                      })}
                  </ul>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="animate-fade-up delay-3 grid grid-cols-2 gap-3">
                {(
                  [
                    ["CRIT", counts.critical, "text-[#ff5555]", "bg-[#ff5555]"],
                    ["HIGH", counts.high, "text-[#ffb86c]", "bg-[#ffb86c]"],
                    ["MED", counts.medium, "text-[#f1fa8c]", "bg-[#f1fa8c]"],
                    ["LOW", counts.low, "text-[#8be9fd]", "bg-[#8be9fd]"],
                  ] as const
                ).map(([label, count, color, dotColor]) => (
                  <div
                    key={label}
                    className="terminal-pane"
                  >
                    <div className="px-3.5 py-3">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${dotColor}`}
                        />
                        <p className="text-[10px] text-[var(--text-muted)] tracking-wider">
                          {label}
                        </p>
                      </div>
                      <p
                        className={`text-xl font-bold tabular-nums ${color}`}
                      >
                        {count}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </aside>

            {/* ── Issues List ── */}
            <section className="lg:col-span-8">
              <div className="animate-fade-up delay-1 mb-4">
                <div className="terminal-pane">
                  <div className="terminal-pane-header justify-between">
                    <div className="flex items-center gap-2">
                      <span className="dot bg-[#ff5555]" />
                      <span className="dot bg-[#f1fa8c]" />
                      <span className="dot bg-[#50fa7b]" />
                      <span className="ml-1">
                        findings ({filteredIssues.length}/{sortedIssues.length})
                      </span>
                    </div>
                  </div>
                  {/* Filter tabs */}
                  <div className="flex flex-wrap gap-0 border-b border-[var(--border)] bg-[var(--bg-elevated)]">
                    {["All", "Critical", "High", "Medium", "Low"].map(
                      (tab) => {
                        const isActive = filterSeverity === tab;
                        const tabLower = tab.toLowerCase();
                        const count =
                          tabLower === "all"
                            ? counts.all
                            : counts[tabLower] || 0;
                        return (
                          <button
                            key={tab}
                            id={`filter-tab-${tab.toLowerCase()}`}
                            type="button"
                            onClick={() => {
                              setFilterSeverity(tab);
                              setExpandedIssue(null);
                            }}
                            className={`relative inline-flex items-center gap-1.5 px-4 py-2.5 text-[11px] tracking-wider uppercase transition-all duration-200 ${
                              isActive
                                ? "text-[var(--text)] bg-[var(--surface)]"
                                : "text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--surface)]/50"
                            }`}
                          >
                            {isActive && (
                              <span className="absolute bottom-0 left-0 right-0 h-px bg-[var(--accent)]" />
                            )}
                            {tab}
                            {count > 0 && (
                              <span
                                className={`rounded px-1 py-px text-[9px] tabular-nums ${
                                  isActive
                                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                                    : "bg-[var(--bg)] text-[var(--text-muted)]"
                                }`}
                              >
                                {count}
                              </span>
                            )}
                          </button>
                        );
                      }
                    )}
                  </div>

                  {/* Issues */}
                  <div>
                    {filteredIssues.length === 0 ? (
                      <div className="animate-scale-in flex flex-col items-center px-6 py-14 text-center">
                        <span className="text-[var(--terminal-green)] text-2xl mb-3">
                          ✓
                        </span>
                        <h3 className="text-sm text-[var(--text)]">
                          No issues found
                        </h3>
                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                          No matches for filter &ldquo;{filterSeverity}&rdquo;.
                        </p>
                      </div>
                    ) : (
                      filteredIssues.map((issue, index) => {
                        const isExpanded = expandedIssue === index;
                        const sev = getSeverity(issue.severity);
                        const delayClass =
                          index < 8 ? `delay-${index + 1}` : "";

                        return (
                          <article
                            key={`${issue.title}-${index}`}
                            id={`issue-card-${index}`}
                            className={`animate-fade-up group border-b border-[var(--border)] last:border-b-0 transition-colors duration-200 hover:bg-[var(--surface-hover)] ${delayClass}`}
                          >
                            <button
                              id={`issue-header-btn-${index}`}
                              type="button"
                              onClick={() =>
                                setExpandedIssue(isExpanded ? null : index)
                              }
                              className="flex w-full items-start gap-3 p-4 text-left"
                            >
                              {/* Severity bar */}
                              <div
                                className={`mt-1 h-full w-0.5 self-stretch shrink-0 rounded-full ${sev.bar} transition-opacity ${
                                  isExpanded ? "opacity-100" : "opacity-50"
                                }`}
                              />
                              <div className="min-w-0 flex-1 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`rounded px-1.5 py-0.5 text-[9px] font-bold tracking-widest ${sev.badge}`}
                                  >
                                    {issue.severity}
                                  </span>
                                  {issue.file && (
                                    <span className="inline-flex max-w-full items-center gap-1 truncate rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                                      <span className="text-[var(--accent)] shrink-0">
                                        ~
                                      </span>
                                      {issue.file}
                                    </span>
                                  )}
                                </div>
                                <h3 className="text-[13px] font-medium leading-snug text-[var(--text)]">
                                  {issue.title}
                                </h3>
                              </div>
                              <div
                                className={`mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[var(--border)] text-[var(--text-muted)] text-xs transition-transform duration-300 ${
                                  isExpanded ? "rotate-180" : ""
                                }`}
                              >
                                ▾
                              </div>
                            </button>

                            {isExpanded && (
                              <div className="animate-accordion border-t border-[var(--border)] bg-[var(--bg-elevated)]/80 px-4 py-4">
                                <div className="space-y-4 pl-3">
                                  <div>
                                    <p className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-[var(--text-muted)]">
                                      // description
                                    </p>
                                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                                      {issue.description}
                                    </p>
                                  </div>

                                  {issue.suggestion && (
                                    <div className="rounded border border-[var(--accent)]/15 bg-[var(--accent-soft)] p-3">
                                      <p className="mb-2 flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-[var(--accent)]">
                                        <span>💡</span>
                                        suggestion
                                      </p>
                                      <pre className="overflow-x-auto whitespace-pre-wrap rounded border border-[var(--border)] bg-[var(--bg)] p-3 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                                        {issue.suggestion}
                                      </pre>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </article>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ═══ Empty State (idle) ═══ */}
        {!reviewData && !loading && !error && (
          <div
            className={`mx-auto mt-2 max-w-2xl ${
              mounted ? "animate-fade-up delay-3" : "opacity-0"
            }`}
          >
            <div className="terminal-pane">
              <div className="terminal-pane-header">
                <span className="dot bg-[var(--text-muted)]" />
                <span>getting_started</span>
              </div>
              <div className="terminal-pane-body space-y-3">
                {[
                  {
                    cmd: "1.",
                    label: "Paste a path",
                    desc: "Local folder or git remote URL",
                  },
                  {
                    cmd: "2.",
                    label: "Run analysis",
                    desc: "Static checks + LLM-powered review",
                  },
                  {
                    cmd: "3.",
                    label: "Fix issues",
                    desc: "Prioritized findings with actionable fixes",
                  },
                ].map((item) => (
                  <div key={item.cmd} className="flex gap-3 text-sm">
                    <span className="text-[var(--accent)] shrink-0 w-5 text-right">
                      {item.cmd}
                    </span>
                    <div>
                      <span className="text-[var(--text)]">
                        {item.label}
                      </span>
                      <span className="text-[var(--text-muted)] ml-2">
                        — {item.desc}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ═══ Footer ═══ */}
      <footer
        className={`border-t border-[var(--border)]/60 py-4 ${
          mounted ? "animate-fade-up delay-5" : "opacity-0"
        }`}
      >
        <div className="kbd-hints">
          <span>
            <kbd className="text-[var(--text-secondary)]">↵</kbd> analyze
          </span>
          <span className="sep">·</span>
          <span>type to search across every source</span>
          <span className="sep">·</span>
          <span>
            <kbd className="text-[var(--accent)]">AI</kbd> powered
          </span>
        </div>
      </footer>
    </div>
  );
}

export default ReviewGithubRepo;
