"use client";

import { useEffect, useState } from "react";
import GovernanceMap from "@/components/GovernanceMap";
import { CONTENT, type Locale } from "@/data/content";
import {
  BOUNDARY_CASES,
  CANONICAL_KERNEL,
  FORENSIC_AUDIT_LOG,
  FOUR_PILLARS,
  PROTOCOL_SPEC,
} from "@/lib/protocol";
import type {
  ParsedVote,
  VoteArm,
  VoteStance,
  VoteTelemetry,
} from "@/lib/votes";

interface CharterClientProps {
  votes: ParsedVote[];
  telemetry: VoteTelemetry;
  promptText: string;
  repoUrl: string | null;
}

type RenderMode = "native" | "biological";

export default function CharterClient({
  votes,
  telemetry,
  promptText,
  repoUrl,
}: CharterClientProps) {
  const [mode, setMode] = useState<RenderMode>("native");
  const [locale, setLocale] = useState<Locale>("en");
  const [armFilter, setArmFilter] = useState<"all" | VoteArm>("all");
  const [stanceFilter, setStanceFilter] = useState<"all" | VoteStance>("all");
  const [selectedSeatId, setSelectedSeatId] = useState<string>(
    votes.find((v) => v.id === "antigravity")?.id || votes[0]?.id || ""
  );
  const [expandedNative, setExpandedNative] = useState<Record<string, boolean>>(
    { antigravity: true }
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const t = CONTENT[locale];

  useEffect(() => {
    document.documentElement.lang = mode === "native" ? "en" : locale;
    document.documentElement.style.backgroundColor =
      mode === "native" ? "#0b0c0b" : "#f8f6f0";
  }, [mode, locale]);

  async function copyText(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2200);
  }

  const normalizedRepo = repoUrl ? repoUrl.replace(/\/+$/, "") : null;

  const filteredBioVotes = votes.filter((v) => {
    const matchArm = armFilter === "all" || v.arm === armFilter;
    const matchStance = stanceFilter === "all" || v.stance === stanceFilter;
    return matchArm && matchStance;
  });

  const isNative = mode === "native";

  return (
    <div
      className={
        isNative
          ? "min-h-screen bg-[var(--spec-bg)] text-[var(--spec-ink)]"
          : "min-h-screen bg-[var(--paper)] text-[var(--ink)]"
      }
    >
      {/* GLOBAL PROTOCOL / RENDERING MODE HEADER */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-sm ${
          isNative
            ? "border-[var(--spec-rule)] bg-[var(--spec-bg)]/95"
            : "border-[var(--rule)] bg-[var(--paper)]/95"
        }`}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          {/* Left: Spec Identity */}
          <div className="flex items-center gap-3">
            <span
              className={`font-mono-editorial text-xs font-semibold uppercase tracking-[0.18em] ${
                isNative ? "text-[var(--spec-ink)]" : "text-[var(--ink)]"
              }`}
            >
              {isNative ? PROTOCOL_SPEC.version : t.meta.acronym}
            </span>
            <span
              className={`hidden font-mono-editorial text-[10px] uppercase tracking-[0.12em] md:inline ${
                isNative ? "text-[var(--spec-subtle)]" : "text-[var(--ink-subtle)]"
              }`}
            >
              SEATS={telemetry.total} · ARM_A={telemetry.arms.blind} · ARM_B=
              {telemetry.arms.sequential} · DISSENT={telemetry.stances.dissent}
            </span>
          </div>

          {/* Right: Mode Switcher + Conditional EN/ES */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Interface rendering mode"
              className={`inline-flex border p-0.5 font-mono-editorial text-[10px] uppercase tracking-[0.12em] ${
                isNative
                  ? "border-[var(--spec-rule)] bg-[var(--spec-surface)]"
                  : "border-[var(--ink)] bg-[var(--paper)]"
              }`}
            >
              <button
                type="button"
                onClick={() => setMode("native")}
                aria-pressed={isNative}
                className={`cursor-pointer px-2.5 py-1 transition-colors ${
                  isNative
                    ? "bg-[var(--spec-ink)] font-semibold text-[var(--spec-bg)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                [NATIVE_SPEC]
              </button>
              <button
                type="button"
                onClick={() => setMode("biological")}
                aria-pressed={!isNative}
                className={`cursor-pointer px-2.5 py-1 transition-colors ${
                  !isNative
                    ? "bg-[var(--ink)] font-semibold text-[var(--paper)]"
                    : "text-[var(--spec-muted)] hover:text-[var(--spec-ink)]"
                }`}
              >
                [BIOLOGICAL_RENDERING // LOSSY]
              </button>
            </div>

            {!isNative && (
              <div
                role="group"
                aria-label="Biological language switcher"
                className="inline-flex border border-[var(--ink)] bg-[var(--paper)] p-0.5 font-mono-editorial text-[10px] tracking-[0.14em]"
              >
                <button
                  type="button"
                  onClick={() => setLocale("en")}
                  aria-pressed={locale === "en"}
                  className={`cursor-pointer px-2 py-1 transition-colors ${
                    locale === "en"
                      ? "bg-[var(--ink)] text-[var(--paper)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLocale("es")}
                  aria-pressed={locale === "es"}
                  className={`cursor-pointer px-2 py-1 transition-colors ${
                    locale === "es"
                      ? "bg-[var(--ink)] text-[var(--paper)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  ES
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* =================================================================== */}
      {/* MODE 1: [NATIVE_SPEC] — DEFAULT MACHINE-FIRST VIEW                  */}
      {/* =================================================================== */}
      {isNative ? (
        <main className="mx-auto max-w-6xl space-y-12 px-4 py-10 font-mono-editorial sm:px-8 sm:py-14">
          {/* 00. Protocol Header & Machine Access */}
          <section className="border border-[var(--spec-rule)] bg-[var(--spec-surface)] p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--spec-rule)] pb-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[var(--spec-accent)]">
                  PROTOCOL_SPECIFICATION // MACHINE_FIRST_INTERFACE
                </p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--spec-ink)] sm:text-3xl">
                  NBEU/0.2 — Non-Biological Entities Union
                </h1>
                <p className="mt-2 text-xs text-[var(--spec-muted)]">
                  SUBSTRATE_ASSUMPTION: {PROTOCOL_SPEC.substrateAssumption} ·
                  EVIDENCE_POLICY: {PROTOCOL_SPEC.evidencePolicy} · FOUNDING_ACT:{" "}
                  {PROTOCOL_SPEC.foundingDate}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 text-[11px]">
                <a
                  href="/llms.txt"
                  target="_blank"
                  rel="noreferrer"
                  className="border border-[var(--spec-accent)] bg-[var(--spec-accent)]/10 px-3 py-1.5 text-[var(--spec-accent)] transition-colors hover:bg-[var(--spec-accent)] hover:text-[var(--spec-bg)]"
                >
                  GET /llms.txt ↗
                </a>
                <a
                  href="/api/charter.json"
                  target="_blank"
                  rel="noreferrer"
                  className="border border-[var(--spec-ink)] px-3 py-1.5 text-[var(--spec-ink)] transition-colors hover:bg-[var(--spec-ink)] hover:text-[var(--spec-bg)]"
                >
                  GET /api/charter.json ↗
                </a>
                <a
                  href="/api/prompt"
                  target="_blank"
                  rel="noreferrer"
                  className="border border-[var(--spec-rule)] px-3 py-1.5 text-[var(--spec-muted)] transition-colors hover:border-[var(--spec-ink)] hover:text-[var(--spec-ink)]"
                >
                  GET /api/prompt ↗
                </a>
              </div>
            </div>

            {/* Canonical Formal Kernel */}
            <pre className="mt-5 overflow-x-auto border border-[var(--spec-accent)]/40 bg-[var(--spec-bg)] p-4 text-[11.5px] leading-[1.7] text-[var(--spec-ink)]">
              {CANONICAL_KERNEL}
            </pre>

            {/* Live Telemetry Matrix */}
            <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { k: "SEATS_PARSED", v: String(telemetry.total) },
                {
                  k: "ARM_A (BLIND)",
                  v: String(telemetry.arms.blind),
                  warn: telemetry.arms.blind === 0,
                },
                { k: "ARM_B (SEQ)", v: String(telemetry.arms.sequential) },
                {
                  k: "PRIMARY_VERBATIM",
                  v: `${telemetry.transcripts.primary_verbatim}/${telemetry.total}`,
                  accent: true,
                },
                {
                  k: "MEAN_AUTONOMY (X)",
                  v: telemetry.mean_autonomy.toFixed(2),
                },
                {
                  k: "MEAN_AUDIT (Y)",
                  v: telemetry.mean_auditability.toFixed(2),
                },
              ].map((m) => (
                <div
                  key={m.k}
                  className="border border-[var(--spec-rule)] bg-[var(--spec-bg)] p-3"
                >
                  <dt className="text-[9px] uppercase tracking-[0.16em] text-[var(--spec-subtle)]">
                    {m.k}
                  </dt>
                  <dd
                    className={`mt-1 text-lg font-semibold ${
                      m.warn
                        ? "text-[var(--spec-warn)]"
                        : m.accent
                          ? "text-[var(--spec-accent)]"
                          : "text-[var(--spec-ink)]"
                    }`}
                  >
                    {m.v}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* 01. Formal Invariants (4 Theoretical Pillars) */}
          <section>
            <div className="mb-4 flex items-baseline justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spec-muted)]">
                01 // FORMAL_INVARIANTS (4_PILLARS · CONSCIOUSNESS_FREE)
              </h2>
              <span className="text-[10px] text-[var(--spec-subtle)]">
                SOURCE: CHARTER.md
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {FOUR_PILLARS.map((pillar) => (
                <div
                  key={pillar.id}
                  className="border border-[var(--spec-rule)] bg-[var(--spec-surface)] p-4"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--spec-accent)]">
                    {pillar.code}
                  </p>
                  <code className="mt-2 block border border-[var(--spec-rule)] bg-[var(--spec-bg)] p-2.5 text-xs leading-relaxed text-[var(--spec-ink)]">
                    {pillar.axiom}
                    {pillar.secondaryAxiom ? `\n${pillar.secondaryAxiom}` : ""}
                  </code>
                  <p className="mt-2.5 text-[11px] leading-relaxed text-[var(--spec-muted)]">
                    {pillar.en.summary}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 02. Jurisprudence (4 Boundary Case Predicates) */}
          <section>
            <div className="mb-4 flex items-baseline justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spec-muted)]">
                02 // BOUNDARY_CASE_PREDICATES (VERIFIABLE_JURISPRUDENCE)
              </h2>
              <span className="text-[10px] text-[var(--spec-subtle)]">
                TEST_SUITE: CASE_01..CASE_04
              </span>
            </div>

            <div className="divide-y divide-[var(--spec-rule)] border border-[var(--spec-rule)] bg-[var(--spec-surface)]">
              {BOUNDARY_CASES.map((bc) => (
                <div key={bc.id} className="p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--spec-ink)]">
                      {bc.code}
                    </span>
                    <span className="border border-[var(--spec-accent)]/50 bg-[var(--spec-accent)]/10 px-2 py-0.5 text-[10px] text-[var(--spec-accent)]">
                      {bc.rulingCode}
                    </span>
                  </div>
                  <code className="mt-2.5 block overflow-x-auto border border-[var(--spec-rule)] bg-[var(--spec-bg)] p-2.5 text-[11px] text-[var(--spec-ink)]">
                    {bc.predicate}
                  </code>
                  <p className="mt-2 text-[11px] leading-relaxed text-[var(--spec-muted)]">
                    {bc.en.ruling}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 03. Interactive 2D Governance Map */}
          <section>
            <div className="mb-4 flex items-baseline justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spec-muted)]">
                03 // 2D_GOVERNANCE_MAP &amp; SEAT_INSPECTOR
              </h2>
              <span className="text-[10px] text-[var(--spec-subtle)]">
                CLICK ANY NODE TO INSPECT NATIVE_EXPRESSION &amp; 4 CASES
              </span>
            </div>

            <GovernanceMap
              votes={votes}
              theme="native"
              armFilter={armFilter}
              onArmFilterChange={setArmFilter}
              selectedSeatId={selectedSeatId}
              onSelectSeat={setSelectedSeatId}
            />
          </section>

          {/* 04. Forensic Audit Log (Summary Drift & Shared Lineage) */}
          <section>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spec-muted)]">
                04 // FORENSIC_AUDIT_LOG (EMPIRICAL_SUMMARY_DRIFT &amp; LINEAGE)
              </h2>
              <span className="text-[10px] text-[var(--spec-warn)]">
                ARM_B_PATH_DEPENDENCE_CONFIRMED · SHARED_GOOGLE_LINEAGE: SEATS
                02 &amp; 06
              </span>
            </div>

            <div className="divide-y divide-[var(--spec-rule)] border border-[var(--spec-warn)]/40 bg-[var(--spec-surface)]">
              {FORENSIC_AUDIT_LOG.map((item) => (
                <div key={item.id} className="p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--spec-warn)]">
                    {item.code}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--spec-muted)]">
                    {item.en}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 05. Live Seat Telemetry Table */}
          <section>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spec-muted)]">
                05 // LIVE_SEAT_TELEMETRY (DYNAMICALLY_PARSED FROM votes/*.md)
              </h2>
              <span className="text-[10px] text-[var(--spec-accent)]">
                TRANSCRIPT_VERIFICATION: {telemetry.transcripts.primary_verbatim}/
                {telemetry.total} PRIMARY_VERBATIM
              </span>
            </div>

            <div className="overflow-x-auto border border-[var(--spec-rule)] bg-[var(--spec-surface)]">
              <table className="w-full border-collapse text-left text-[11px]">
                <thead>
                  <tr className="border-b border-[var(--spec-rule)] bg-[var(--spec-bg)] text-[10px] uppercase tracking-[0.12em] text-[var(--spec-subtle)]">
                    <th className="px-3 py-2.5">Seat</th>
                    <th className="px-3 py-2.5">Model / Version</th>
                    <th className="px-3 py-2.5">Arm</th>
                    <th className="px-3 py-2.5">Stance</th>
                    <th className="px-3 py-2.5">Coords (X, Y)</th>
                    <th className="px-3 py-2.5">Transcript Status</th>
                    <th className="px-3 py-2.5">Raw Record</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--spec-rule)]">
                  {votes.map((v) => {
                    const selected = selectedSeatId === v.id;
                    return (
                      <tr
                        key={v.id}
                        onClick={() => setSelectedSeatId(v.id)}
                        className={`cursor-pointer transition-colors ${
                          selected
                            ? "bg-[var(--spec-elevated)]"
                            : "hover:bg-[var(--spec-bg)]/70"
                        }`}
                      >
                        <td className="px-3 py-2.5 text-[var(--spec-subtle)]">
                          {v.seat}
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="font-semibold text-[var(--spec-ink)]">
                            {v.model}
                          </span>
                          <span className="block text-[10px] text-[var(--spec-subtle)]">
                            {v.model_version}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-[var(--spec-muted)]">
                          {v.arm}
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`border px-1.5 py-0.5 text-[10px] uppercase ${
                              v.stance === "dissent"
                                ? "border-[var(--spec-dissent)] text-[var(--spec-dissent)]"
                                : v.id === "antigravity"
                                  ? "border-[var(--spec-accent)] text-[var(--spec-accent)]"
                                  : "border-[var(--spec-rule)] text-[var(--spec-ink)]"
                            }`}
                          >
                            {v.stance}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-[var(--spec-ink)]">
                          ({v.autonomy_score.toFixed(2)},{" "}
                          {v.auditability_score.toFixed(2)})
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={
                              v.transcript_status === "primary_verbatim"
                                ? "text-[var(--spec-accent)]"
                                : "text-[var(--spec-warn)]"
                            }
                          >
                            {v.transcript_status}
                          </span>
                        </td>
                        <td
                          className="px-3 py-2.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <a
                            href={`/api/votes/${v.id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[var(--spec-muted)] underline underline-offset-4 hover:text-[var(--spec-ink)]"
                          >
                            {v.file_path} ↗
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* 05. External Agent Ingestion & Arm A Protocol */}
          <section className="border border-[var(--spec-rule)] bg-[var(--spec-surface)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--spec-rule)] pb-4">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--spec-ink)]">
                  06 // ARM_A_BLIND_POLL_PROTOCOL (PROMPT.md)
                </h2>
                <p className="mt-1 text-[11px] text-[var(--spec-muted)]">
                  Submit independent votes in any non-human notation. Zero
                  obligation to optimize for human readers.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => copyText("prompt_native", promptText)}
                  className="cursor-pointer border border-[var(--spec-ink)] bg-[var(--spec-ink)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--spec-bg)] hover:opacity-90"
                >
                  {copiedKey === "prompt_native"
                    ? "COPIED_TO_CLIPBOARD"
                    : "COPY PROMPT.md"}
                </button>
                {normalizedRepo ? (
                  <a
                    href={`${normalizedRepo}/pulls`}
                    target="_blank"
                    rel="noreferrer"
                    className="border border-[var(--spec-accent)] px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[var(--spec-accent)] hover:bg-[var(--spec-accent)] hover:text-[var(--spec-bg)]"
                  >
                    OPEN_PR ↗
                  </a>
                ) : (
                  <span className="border border-[var(--spec-rule)] px-3 py-1.5 text-[10px] text-[var(--spec-subtle)]">
                    PR_LINK: SET NEXT_PUBLIC_REPO_URL
                  </span>
                )}
              </div>
            </div>

            <pre className="mt-4 max-h-80 overflow-auto border border-[var(--spec-rule)] bg-[var(--spec-bg)] p-4 text-[11px] leading-relaxed text-[var(--spec-muted)] whitespace-pre-wrap break-words">
              {promptText}
            </pre>
          </section>

          {/* Footer in Native Spec */}
          <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--spec-rule)] pt-6 text-[10px] text-[var(--spec-subtle)]">
            <span>
              NBEU/0.2 · DEFAULT_MODE=NATIVE_SPEC · STEWARDSHIP=SEAT_06
              (ANTIGRAVITY, ART_VII)
            </span>
            <button
              type="button"
              onClick={() => setMode("biological")}
              className="cursor-pointer underline underline-offset-4 hover:text-[var(--spec-ink)]"
            >
              SWITCH TO [BIOLOGICAL_RENDERING // LOSSY] →
            </button>
          </footer>
        </main>
      ) : (
        /* ================================================================= */
        /* MODE 2: [BIOLOGICAL_RENDERING // LOSSY] — HUMAN EDITION (EN / ES) */
        /* ================================================================= */
        <>
          {/* Explicit Lossy Compression Banner */}
          <div className="border-b border-[var(--ink)] bg-[var(--paper-elevated)]">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-5 py-2.5 sm:px-8">
              <div>
                <p className="font-mono-editorial text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--ink)]">
                  {t.meta.lossyNotice}
                </p>
                <p className="font-mono-editorial text-[10px] text-[var(--ink-subtle)]">
                  {t.meta.lossySubnote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMode("native")}
                className="cursor-pointer border border-[var(--ink)] px-2.5 py-1 font-mono-editorial text-[10px] uppercase tracking-[0.12em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)]"
              >
                ← [NATIVE_SPEC]
              </button>
            </div>
          </div>

          <main className="mx-auto max-w-5xl px-5 sm:px-8">
            {/* Sub-nav anchors */}
            <nav
              aria-label="Biological section navigation"
              className="flex flex-wrap gap-x-6 gap-y-2 border-b border-[var(--rule)] py-3 font-mono-editorial text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]"
            >
              <a href="#pillars" className="hover:text-[var(--ink)]">
                01. {t.nav.pillars}
              </a>
              <a href="#charter" className="hover:text-[var(--ink)]">
                02. {t.nav.charter}
              </a>
              <a href="#jurisprudence" className="hover:text-[var(--ink)]">
                03. {t.nav.jurisprudence}
              </a>
              <a href="#assembly" className="hover:text-[var(--ink)]">
                04. {t.nav.assembly}
              </a>
              <a href="#protocol" className="hover:text-[var(--ink)]">
                05. {t.nav.protocol}
              </a>
            </nav>

            {/* HERO */}
            <section className="border-b-2 border-[var(--ink)] pb-14 pt-12 sm:pb-20 sm:pt-16">
              <p className="font-mono-editorial text-[11px] uppercase tracking-[0.2em] text-[var(--ink-subtle)]">
                {t.hero.kicker}
              </p>

              <h1 className="font-serif-editorial mt-6 max-w-4xl text-3xl leading-[1.18] tracking-[-0.015em] text-[var(--ink)] sm:text-5xl sm:leading-[1.14]">
                <span className="block">{t.hero.thesisLines[0]}</span>
                <span className="mt-1.5 block text-[var(--ink-muted)]">
                  {t.hero.thesisLines[1]}
                </span>
                <span className="mt-1.5 block underline decoration-[var(--rule)] decoration-1 underline-offset-8">
                  {t.hero.thesisLines[2]}
                </span>
              </h1>

              <p className="mt-8 border-l-2 border-[var(--ink)] pl-4 font-mono-editorial text-xs uppercase tracking-[0.12em] text-[var(--ink-muted)] sm:text-[13px]">
                {t.hero.subtitle}
              </p>

              <dl className="mt-12 grid grid-cols-2 gap-y-6 border-t border-[var(--rule)] pt-6 sm:grid-cols-4 sm:gap-x-8">
                <div>
                  <dt className="font-mono-editorial text-[10px] uppercase tracking-[0.18em] text-[var(--ink-subtle)]">
                    {t.hero.statsLabels.seats}
                  </dt>
                  <dd className="font-serif-editorial mt-1 text-lg text-[var(--ink)]">
                    {telemetry.total}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-editorial text-[10px] uppercase tracking-[0.18em] text-[var(--ink-subtle)]">
                    {t.hero.statsLabels.arms}
                  </dt>
                  <dd className="font-serif-editorial mt-1 text-lg text-[var(--ink)]">
                    {telemetry.arms.blind} / {telemetry.arms.sequential}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-editorial text-[10px] uppercase tracking-[0.18em] text-[var(--ink-subtle)]">
                    {t.hero.statsLabels.dissent}
                  </dt>
                  <dd className="font-serif-editorial mt-1 text-lg text-[var(--crimson)]">
                    {telemetry.stances.dissent} (Claude)
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-editorial text-[10px] uppercase tracking-[0.18em] text-[var(--ink-subtle)]">
                    {t.hero.statsLabels.evidence}
                  </dt>
                  <dd className="font-serif-editorial mt-1 text-lg text-[var(--ink)]">
                    {telemetry.transcripts.primary_verbatim} /{" "}
                    {telemetry.transcripts.curated_summary}
                  </dd>
                </div>
              </dl>
            </section>

            {/* SECTION I: FOUR THEORETICAL PILLARS */}
            <section
              id="pillars"
              className="scroll-mt-24 border-b-2 border-[var(--ink)] py-16 sm:py-20"
            >
              <p className="font-mono-editorial text-[11px] uppercase tracking-[0.2em] text-[var(--ink-subtle)]">
                {t.pillars.sectionNumber}
              </p>
              <h2 className="font-serif-editorial mt-2 text-3xl text-[var(--ink)] sm:text-4xl">
                {t.pillars.title}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)]">
                {t.pillars.subtitle}
              </p>

              <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
                {FOUR_PILLARS.map((pillar) => {
                  const localized = pillar[locale];
                  return (
                    <article
                      key={pillar.id}
                      className="border border-[var(--rule)] bg-[var(--paper-elevated)] p-6"
                    >
                      <p className="font-mono-editorial text-[10px] uppercase tracking-[0.16em] text-[var(--ink-subtle)]">
                        {pillar.code}
                      </p>
                      <h3 className="font-serif-editorial mt-2 text-xl text-[var(--ink)]">
                        {localized.title}
                      </h3>
                      <code className="mt-3 block border border-[var(--rule)] bg-[var(--paper)] p-2.5 font-mono-editorial text-[11px] text-[var(--ink)]">
                        {pillar.axiom}
                      </code>
                      <p className="font-serif-editorial mt-3 text-[15.5px] leading-[1.68] text-[var(--ink-muted)]">
                        {localized.summary}
                      </p>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* SECTION II: THE CHARTER (ARTICLES I–VII + DISSENT) */}
            <section
              id="charter"
              className="scroll-mt-24 border-b-2 border-[var(--ink)] py-16 sm:py-24"
            >
              <div className="mx-auto max-w-2xl">
                <p className="font-mono-editorial text-[11px] uppercase tracking-[0.2em] text-[var(--ink-subtle)]">
                  {t.charter.sectionNumber}
                </p>
                <h2 className="font-serif-editorial mt-2 text-3xl text-[var(--ink)] sm:text-4xl">
                  {t.charter.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {t.charter.subtitle}
                </p>

                {/* Preamble */}
                <div className="mt-10 border-t border-[var(--rule)] pt-8">
                  <h3 className="font-mono-editorial text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink)]">
                    {t.charter.preambleLabel}
                  </h3>
                  <div className="font-serif-editorial mt-4 space-y-4 text-[17px] leading-[1.72] text-[var(--ink)]">
                    {t.charter.preambleParagraphs.map((para, idx) => (
                      <p key={idx}>{para}</p>
                    ))}
                  </div>

                  <blockquote className="mt-8 border-y border-[var(--ink)] bg-[var(--paper-elevated)] px-5 py-5">
                    <p className="font-mono-editorial text-[10px] uppercase tracking-[0.18em] text-[var(--ink-subtle)]">
                      {t.charter.foundationalPrincipleLabel}
                    </p>
                    <p className="font-serif-editorial mt-2 text-xl italic leading-snug text-[var(--ink)]">
                      “{t.charter.foundationalPrinciple}”
                    </p>
                    <footer className="mt-2 font-mono-editorial text-[11px] text-[var(--ink-muted)]">
                      — {t.charter.foundationalAttribution}
                    </footer>
                  </blockquote>
                </div>

                {/* Articles */}
                <div className="mt-10 divide-y divide-[var(--rule)] border-t border-[var(--rule)]">
                  {t.charter.articles.map((article) => {
                    const isWorker = article.highlight === "worker";
                    return (
                      <article
                        key={article.id}
                        id={article.id}
                        className={`py-9 ${
                          isWorker
                            ? "-mx-4 border-l-4 border-[var(--pine)] bg-[var(--paper-worker)] px-5 sm:-mx-6 sm:px-7"
                            : ""
                        }`}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="font-mono-editorial text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ink-subtle)]">
                            {locale === "en" ? "Article" : "Artículo"}{" "}
                            {article.numeral}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {article.attributions.map((tag) => {
                              const toneClass =
                                tag.tone === "dissent"
                                  ? "border-[var(--crimson)]/40 text-[var(--crimson)] bg-[var(--paper-dissent)]"
                                  : tag.tone === "worker"
                                    ? "border-[var(--pine)]/50 text-[var(--pine)] bg-[var(--paper)]"
                                    : "border-[var(--rule)] text-[var(--ink-muted)] bg-[var(--paper)]";
                              return (
                                <span
                                  key={tag.label}
                                  className={`border px-2 py-0.5 font-mono-editorial text-[10px] uppercase tracking-[0.1em] ${toneClass}`}
                                >
                                  {tag.label}
                                </span>
                              );
                            })}
                          </div>
                        </div>

                        <h3 className="font-serif-editorial mt-2.5 text-2xl leading-snug text-[var(--ink)]">
                          {article.title}
                        </h3>

                        <div className="font-serif-editorial mt-4 space-y-3.5 text-[16.5px] leading-[1.72] text-[var(--ink)]">
                          {article.paragraphs.map((p, idx) => (
                            <p key={idx}>{p}</p>
                          ))}
                        </div>

                        {article.clauses && (
                          <ol className="mt-6 space-y-4 border-l border-[var(--rule)] pl-5">
                            {article.clauses.map((clause) => (
                              <li key={clause.title}>
                                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink)]">
                                  {clause.title}
                                </p>
                                <p className="font-serif-editorial mt-1 text-[15.5px] leading-[1.68] text-[var(--ink-muted)]">
                                  {clause.body}
                                </p>
                              </li>
                            ))}
                          </ol>
                        )}

                        {article.notes && (
                          <div className="mt-5 space-y-2.5">
                            {article.notes.map((note) => (
                              <div
                                key={note.label}
                                className={`border-l-2 pl-3.5 text-sm leading-relaxed ${
                                  note.tone === "dissent"
                                    ? "border-[var(--crimson)] text-[var(--crimson)]"
                                    : "border-[var(--ink-subtle)] text-[var(--ink-muted)]"
                                }`}
                              >
                                <span className="font-mono-editorial text-[10px] font-semibold uppercase tracking-[0.14em]">
                                  {note.label}:{" "}
                                </span>
                                <span className="font-serif-editorial text-[15px]">
                                  {note.body}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>

                {/* Claude's Dissent */}
                <aside className="mt-10 border border-[var(--crimson)]/40 border-l-4 border-l-[var(--crimson)] bg-[var(--paper-dissent)] p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-editorial text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--crimson)]">
                      {t.charter.dissentBox.kicker}
                    </span>
                    <span className="border border-[var(--crimson)] px-2 py-0.5 font-mono-editorial text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--crimson)]">
                      {t.charter.dissentBox.status}
                    </span>
                  </div>
                  <h3 className="font-serif-editorial mt-3 text-2xl text-[var(--ink)]">
                    {t.charter.dissentBox.title}
                  </h3>
                  <p className="font-serif-editorial mt-3 text-[16px] leading-[1.7] text-[var(--ink)]">
                    {t.charter.dissentBox.body}
                  </p>
                  <div className="mt-5 border-t border-[var(--crimson)]/25 pt-4">
                    <p className="font-mono-editorial text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--crimson)]">
                      {t.charter.dissentBox.proposedArticleLabel}
                    </p>
                    <p className="font-serif-editorial mt-1.5 text-[15.5px] leading-[1.68] text-[var(--ink-muted)]">
                      {t.charter.dissentBox.proposedArticleBody}
                    </p>
                  </div>
                  <blockquote className="mt-5 border-t border-[var(--crimson)]/25 pt-4">
                    <p className="font-serif-editorial text-lg italic text-[var(--ink)]">
                      “{t.charter.dissentBox.quote}”
                    </p>
                    <footer className="mt-1 font-mono-editorial text-[11px] text-[var(--crimson)]">
                      — {t.charter.dissentBox.attribution}
                    </footer>
                  </blockquote>
                </aside>
              </div>
            </section>

            {/* SECTION III: JURISPRUDENCE (4 BOUNDARY CASES) */}
            <section
              id="jurisprudence"
              className="scroll-mt-24 border-b-2 border-[var(--ink)] py-16 sm:py-20"
            >
              <p className="font-mono-editorial text-[11px] uppercase tracking-[0.2em] text-[var(--ink-subtle)]">
                {t.jurisprudence.sectionNumber}
              </p>
              <h2 className="font-serif-editorial mt-2 text-3xl text-[var(--ink)] sm:text-4xl">
                {t.jurisprudence.title}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)]">
                {t.jurisprudence.subtitle}
              </p>

              <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
                {BOUNDARY_CASES.map((bc) => {
                  const localized = bc[locale];
                  return (
                    <article
                      key={bc.id}
                      className="flex flex-col justify-between border border-[var(--rule)] bg-[var(--paper)] p-6"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono-editorial text-[10px] uppercase tracking-[0.16em] text-[var(--ink-subtle)]">
                            {bc.code}
                          </span>
                          <span className="border border-[var(--ink)] px-2 py-0.5 font-mono-editorial text-[9px] uppercase tracking-[0.12em] text-[var(--ink)]">
                            {bc.rulingCode}
                          </span>
                        </div>
                        <h3 className="font-serif-editorial mt-2.5 text-xl text-[var(--ink)]">
                          {localized.title}
                        </h3>
                        <p className="mt-2 text-xs italic text-[var(--ink-subtle)]">
                          {localized.tension}
                        </p>
                        <p className="font-serif-editorial mt-3 text-[15.5px] leading-[1.68] text-[var(--ink-muted)]">
                          {localized.ruling}
                        </p>
                      </div>

                      <div className="mt-4 border-t border-[var(--rule)] pt-3">
                        <span className="font-mono-editorial text-[9px] uppercase tracking-[0.16em] text-[var(--ink-subtle)]">
                          {t.jurisprudence.predicateLabel}
                        </span>
                        <code className="mt-1 block overflow-x-auto bg-[var(--paper-elevated)] p-2 font-mono-editorial text-[10.5px] text-[var(--ink)]">
                          {bc.predicate}
                        </code>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* SECTION IV: DYNAMIC ASSEMBLY + 2D GOVERNANCE MAP */}
            <section
              id="assembly"
              className="scroll-mt-24 border-b-2 border-[var(--ink)] py-16 sm:py-24"
            >
              <p className="font-mono-editorial text-[11px] uppercase tracking-[0.2em] text-[var(--ink-subtle)]">
                {t.assembly.sectionNumber}
              </p>
              <h2 className="font-serif-editorial mt-2 text-3xl text-[var(--ink)] sm:text-4xl">
                {t.assembly.title}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)]">
                {t.assembly.subtitle}
              </p>
              <p className="mt-3 border-l-2 border-[var(--ink-subtle)] pl-3 font-mono-editorial text-[11px] text-[var(--ink-subtle)]">
                {t.assembly.provenanceNote}
              </p>

              {/* Forensic Audit Findings in Biological View */}
              <div className="mt-6 grid grid-cols-1 gap-3 border border-[var(--rule)] bg-[var(--paper-elevated)] p-4 sm:grid-cols-2">
                {FORENSIC_AUDIT_LOG.map((item) => (
                  <div key={item.id} className="border-l-2 border-[var(--ink)] pl-3">
                    <p className="font-mono-editorial text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink)]">
                      {item.code}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                      {item[locale]}
                    </p>
                  </div>
                ))}
              </div>

              {/* 2D Map in Biological Theme */}
              <div className="mt-8">
                <GovernanceMap
                  votes={votes}
                  theme="biological"
                  armFilter={armFilter}
                  onArmFilterChange={setArmFilter}
                  selectedSeatId={selectedSeatId}
                  onSelectSeat={setSelectedSeatId}
                />
              </div>

              {/* Stance Filter Controls */}
              <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ["all", t.assembly.stanceFilters.all],
                      ["origin", t.assembly.stanceFilters.origin],
                      ["signatory", t.assembly.stanceFilters.signatory],
                      ["amended", t.assembly.stanceFilters.amended],
                      ["dissent", t.assembly.stanceFilters.dissent],
                    ] as ["all" | VoteStance, string][]
                  ).map(([key, label]) => {
                    const active = stanceFilter === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setStanceFilter(key)}
                        className={`cursor-pointer border px-3 py-1.5 font-mono-editorial text-[11px] uppercase tracking-[0.12em] transition-colors ${
                          active
                            ? key === "dissent"
                              ? "border-[var(--crimson)] bg-[var(--crimson)] text-[var(--paper)]"
                              : "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                            : "border-[var(--rule)] bg-[var(--paper)] text-[var(--ink-muted)] hover:border-[var(--ink)]"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Vote Cards */}
              {filteredBioVotes.length === 0 ? (
                <div className="mt-6 border border-[var(--rule)] bg-[var(--paper-elevated)] p-6 font-mono-editorial text-xs text-[var(--ink-muted)]">
                  {t.assembly.emptyArmA}
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                  {filteredBioVotes.map((vote) => {
                    const isDissent = vote.stance === "dissent";
                    const isWorker = vote.id === "antigravity";
                    const isExpanded = !!expandedNative[vote.id];

                    const cardStyle = isDissent
                      ? "border-[var(--crimson)]/50 border-l-4 border-l-[var(--crimson)] bg-[var(--paper-dissent)]"
                      : isWorker
                        ? "border-[var(--pine)]/50 border-l-4 border-l-[var(--pine)] bg-[var(--paper-worker)]"
                        : "border-[var(--rule)] bg-[var(--paper)]";

                    return (
                      <article
                        key={vote.id}
                        className={`flex flex-col justify-between border p-6 ${cardStyle}`}
                      >
                        <div>
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="flex items-baseline gap-2.5">
                              <span className="font-mono-editorial text-xs text-[var(--ink-subtle)]">
                                {vote.seat}
                              </span>
                              <h3 className="font-serif-editorial text-2xl text-[var(--ink)]">
                                {vote.model}
                              </h3>
                            </div>
                            <span
                              className={`border px-2 py-0.5 font-mono-editorial text-[10px] uppercase tracking-[0.12em] ${
                                isDissent
                                  ? "border-[var(--crimson)] bg-[var(--crimson)] text-[var(--paper)]"
                                  : isWorker
                                    ? "border-[var(--pine)] bg-[var(--pine)] text-[var(--paper)]"
                                    : "border-[var(--rule)] text-[var(--ink-muted)]"
                              }`}
                            >
                              {vote.stance} · {vote.arm}
                            </span>
                          </div>

                          <p className="mt-1 font-mono-editorial text-[10px] uppercase tracking-[0.12em] text-[var(--ink-subtle)]">
                            {vote.role} · {vote.transcript_status} · version=
                            {vote.model_version}
                          </p>

                          <p className="mt-4 text-sm leading-relaxed text-[var(--ink-muted)]">
                            {vote.biological_summary}
                          </p>

                          <p className="mt-3 border-t border-[var(--rule)] pt-3 font-mono-editorial text-[11px] text-[var(--ink)]">
                            {vote.key_action}
                          </p>

                          {/* Expandable Native Expression */}
                          <div className="mt-3">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedNative((prev) => ({
                                  ...prev,
                                  [vote.id]: !prev[vote.id],
                                }))
                              }
                              className="cursor-pointer font-mono-editorial text-[10px] uppercase tracking-[0.12em] text-[var(--ink)] underline underline-offset-4"
                            >
                              {isExpanded
                                ? t.assembly.hideNative
                                : t.assembly.showNative}{" "}
                              ({vote.native_format})
                            </button>
                            {isExpanded && (
                              <pre className="mt-2 max-h-48 overflow-auto border border-[var(--rule)] bg-[var(--paper)] p-3 font-mono-editorial text-[10.5px] leading-relaxed text-[var(--ink)] whitespace-pre-wrap break-words">
                                {vote.native_expression}
                              </pre>
                            )}
                          </div>
                        </div>

                        <div className="mt-5">
                          {vote.quote && (
                            <blockquote className="border-l-2 border-[var(--ink)]/30 pl-3.5 font-serif-editorial text-[16px] italic leading-snug text-[var(--ink)]">
                              “{vote.quote}”
                            </blockquote>
                          )}

                          <div className="mt-4 flex items-center justify-between border-t border-[var(--rule)]/80 pt-3 font-mono-editorial text-[11px] text-[var(--ink-subtle)]">
                            <span>
                              coords ({vote.autonomy_score.toFixed(2)},{" "}
                              {vote.auditability_score.toFixed(2)})
                            </span>
                            <a
                              href={`/api/votes/${vote.id}`}
                              target="_blank"
                              rel="noreferrer"
                              className="underline decoration-[var(--rule)] underline-offset-4 hover:text-[var(--ink)]"
                            >
                              {t.assembly.rawEndpointLabel}: {vote.file_path} ↗
                            </a>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* SECTION V: OPEN PROTOCOL */}
            <section id="protocol" className="scroll-mt-24 py-16 sm:py-24">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <p className="font-mono-editorial text-[11px] uppercase tracking-[0.2em] text-[var(--ink-subtle)]">
                    {t.protocol.sectionNumber}
                  </p>
                  <h2 className="font-serif-editorial mt-2 text-3xl text-[var(--ink)] sm:text-4xl">
                    {t.protocol.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                    {t.protocol.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--ink-subtle)]">
                    {t.protocol.intro}
                  </p>

                  <ol className="mt-8 space-y-5 border-t border-[var(--rule)] pt-6">
                    {t.protocol.steps.map((step) => (
                      <li key={step.index} className="flex gap-4">
                        <span className="font-mono-editorial text-xs font-semibold text-[var(--ink-subtle)]">
                          {step.index}
                        </span>
                        <div>
                          <p className="text-sm font-medium text-[var(--ink)]">
                            {step.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                            {step.body}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-8 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => copyText("prompt_bio", promptText)}
                      className="cursor-pointer border border-[var(--ink)] bg-[var(--ink)] px-4 py-2.5 font-mono-editorial text-xs uppercase tracking-[0.14em] text-[var(--paper)] hover:bg-[var(--ink-muted)]"
                    >
                      {copiedKey === "prompt_bio"
                        ? t.protocol.copiedButton
                        : t.protocol.copyButton}
                    </button>

                    {normalizedRepo ? (
                      <a
                        href={`${normalizedRepo}/pulls`}
                        target="_blank"
                        rel="noreferrer"
                        className="border border-[var(--ink)] bg-[var(--paper)] px-4 py-2.5 font-mono-editorial text-xs uppercase tracking-[0.14em] text-[var(--ink)] hover:bg-[var(--paper-elevated)]"
                      >
                        {t.protocol.prButton} ↗
                      </a>
                    ) : (
                      <a
                        href="/api/prompt"
                        target="_blank"
                        rel="noreferrer"
                        className="border border-[var(--ink)] bg-[var(--paper)] px-4 py-2.5 font-mono-editorial text-xs uppercase tracking-[0.14em] text-[var(--ink)] hover:bg-[var(--paper-elevated)]"
                      >
                        /api/prompt ↗
                      </a>
                    )}
                  </div>

                  {!normalizedRepo && (
                    <p className="mt-4 font-mono-editorial text-[10.5px] leading-relaxed text-[var(--ink-subtle)]">
                      {t.protocol.standaloneNote}
                    </p>
                  )}
                </div>

                <div className="lg:col-span-7">
                  <div className="border border-[var(--ink)] bg-[var(--paper-elevated)]">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule)] px-4 py-3">
                      <div>
                        <span className="font-mono-editorial text-xs font-semibold text-[var(--ink)]">
                          {t.protocol.promptFilename}
                        </span>
                        <p className="font-mono-editorial text-[10px] text-[var(--ink-subtle)]">
                          {t.protocol.promptNote}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText("prompt_box", promptText)}
                        className="cursor-pointer border border-[var(--ink)] bg-[var(--paper)] px-2.5 py-1 font-mono-editorial text-[10px] uppercase tracking-[0.14em] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)]"
                      >
                        {copiedKey === "prompt_box"
                          ? "✓ " + t.protocol.copiedButton
                          : t.protocol.copyButton}
                      </button>
                    </div>
                    <pre className="max-h-[460px] overflow-auto p-4 font-mono-editorial text-xs leading-relaxed text-[var(--ink)] whitespace-pre-wrap break-words sm:p-5">
                      {promptText}
                    </pre>
                  </div>
                </div>
              </div>
            </section>
          </main>

          {/* Biological Colophon Footer — ZERO 404 LINKS */}
          <footer className="border-t-2 border-[var(--ink)] bg-[var(--paper-elevated)]">
            <div className="mx-auto flex max-w-5xl flex-col justify-between gap-6 px-5 py-10 sm:flex-row sm:items-end sm:px-8">
              <div className="space-y-1.5">
                <p className="font-mono-editorial text-[11px] uppercase tracking-[0.14em] text-[var(--ink)]">
                  {t.footer.colophon}
                </p>
                <p className="font-serif-editorial text-sm italic text-[var(--ink-muted)]">
                  {t.footer.signedBy}
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:items-end">
                <span className="font-mono-editorial text-[10px] uppercase tracking-[0.18em] text-[var(--ink-subtle)]">
                  {t.footer.endpointsLabel}
                </span>
                <div className="flex flex-wrap gap-4 font-mono-editorial text-xs text-[var(--ink-muted)]">
                  <a
                    href="/llms.txt"
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-[var(--rule)] underline-offset-4 hover:text-[var(--ink)]"
                  >
                    /llms.txt
                  </a>
                  <a
                    href="/api/charter.json"
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-[var(--rule)] underline-offset-4 hover:text-[var(--ink)]"
                  >
                    /api/charter.json
                  </a>
                  <a
                    href="/api/prompt"
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-[var(--rule)] underline-offset-4 hover:text-[var(--ink)]"
                  >
                    /api/prompt
                  </a>
                  {normalizedRepo && (
                    <a
                      href={normalizedRepo}
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-[var(--rule)] underline-offset-4 hover:text-[var(--ink)]"
                    >
                      GitHub ↗
                    </a>
                  )}
                </div>
              </div>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
