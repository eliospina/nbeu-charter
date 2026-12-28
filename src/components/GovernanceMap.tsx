"use client";

import { useMemo, useState } from "react";
import { BOUNDARY_CASES } from "@/lib/protocol";
import type { ParsedVote, VoteArm } from "@/lib/votes";

interface GovernanceMapProps {
  votes: ParsedVote[];
  theme: "native" | "biological";
  armFilter: "all" | VoteArm;
  onArmFilterChange: (arm: "all" | VoteArm) => void;
  selectedSeatId?: string;
  onSelectSeat?: (id: string) => void;
}

const SVG_W = 520;
const SVG_H = 380;
const PAD_L = 56;
const PAD_R = 26;
const PAD_T = 26;
const PAD_B = 46;
const PLOT_W = SVG_W - PAD_L - PAD_R;
const PLOT_H = SVG_H - PAD_T - PAD_B;

function toSvgX(autonomy: number): number {
  return PAD_L + autonomy * PLOT_W;
}

function toSvgY(auditability: number): number {
  return PAD_T + (1 - auditability) * PLOT_H;
}

export default function GovernanceMap({
  votes,
  theme,
  armFilter,
  onArmFilterChange,
  selectedSeatId,
  onSelectSeat,
}: GovernanceMapProps) {
  const isNative = theme === "native";

  const filteredVotes = useMemo(
    () =>
      armFilter === "all" ? votes : votes.filter((v) => v.arm === armFilter),
    [votes, armFilter]
  );

  const [internalSelected, setInternalSelected] = useState<string>(
    votes.find((v) => v.id === "antigravity")?.id || votes[0]?.id || ""
  );

  const activeId = selectedSeatId ?? internalSelected;
  const activeSeat =
    filteredVotes.find((v) => v.id === activeId) ?? filteredVotes[0] ?? null;

  function selectSeat(id: string) {
    setInternalSelected(id);
    onSelectSeat?.(id);
  }

  const armCounts = {
    all: votes.length,
    blind: votes.filter((v) => v.arm === "blind").length,
    sequential: votes.filter((v) => v.arm === "sequential").length,
  };

  const borderClass = isNative
    ? "border-[var(--spec-rule)] bg-[var(--spec-surface)]"
    : "border-[var(--rule)] bg-[var(--paper-elevated)]";
  const textMain = isNative ? "text-[var(--spec-ink)]" : "text-[var(--ink)]";
  const textMuted = isNative
    ? "text-[var(--spec-muted)]"
    : "text-[var(--ink-muted)]";
  const textSubtle = isNative
    ? "text-[var(--spec-subtle)]"
    : "text-[var(--ink-subtle)]";

  return (
    <div className={`border ${borderClass}`}>
      {/* Map Header & Arm Filter */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 ${
          isNative ? "border-[var(--spec-rule)]" : "border-[var(--rule)]"
        }`}
      >
        <div>
          <p
            className={`font-mono-editorial text-[11px] font-semibold uppercase tracking-[0.16em] ${textMain}`}
          >
            2D_GOVERNANCE_SPACE // X: AUTONOMY vs CORRIGIBILITY · Y: PRIVACY vs
            TRACEABILITY
          </p>
          <p className={`mt-0.5 font-mono-editorial text-[10px] ${textSubtle}`}>
            SOLID_DOT = direct_case_rulings · HOLLOW_RING = primary_transcript
            (unpolled on Cases 01–04, editorial coords)
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter governance map by experimental arm"
          className="flex flex-wrap gap-1"
        >
          {(
            [
              ["all", `ALL (${armCounts.all})`],
              ["blind", `ARM_A: BLIND (${armCounts.blind})`],
              ["sequential", `ARM_B: SEQ (${armCounts.sequential})`],
            ] as ["all" | VoteArm, string][]
          ).map(([key, label]) => {
            const active = armFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onArmFilterChange(key)}
                className={`cursor-pointer border px-2.5 py-1 font-mono-editorial text-[10px] uppercase tracking-[0.12em] transition-colors ${
                  active
                    ? isNative
                      ? "border-[var(--spec-ink)] bg-[var(--spec-ink)] text-[var(--spec-bg)]"
                      : "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                    : isNative
                      ? "border-[var(--spec-rule)] text-[var(--spec-muted)] hover:border-[var(--spec-ink)] hover:text-[var(--spec-ink)]"
                      : "border-[var(--rule)] bg-[var(--paper)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Coordinate SVG + Seat Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* SVG Coordinate Plane */}
        <div
          className={`p-4 lg:col-span-6 lg:border-r ${
            isNative ? "border-[var(--spec-rule)]" : "border-[var(--rule)]"
          }`}
        >
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            role="img"
            aria-label="2D governance scatter plot mapping autonomy against traceability"
            className="h-auto w-full select-none"
          >
            {/* Outer Plot Box */}
            <rect
              x={PAD_L}
              y={PAD_T}
              width={PLOT_W}
              height={PLOT_H}
              fill={isNative ? "#0d0f0d" : "#f8f6f0"}
              stroke={isNative ? "#2c302b" : "#c8c2b3"}
              strokeWidth="1"
            />

            {/* Gridlines at 0.25, 0.50, 0.75 */}
            {[0.25, 0.5, 0.75].map((t) => {
              const gx = toSvgX(t);
              const gy = toSvgY(t);
              const isMid = t === 0.5;
              const strokeColor = isNative
                ? isMid
                  ? "#383d37"
                  : "#1b1e1b"
                : isMid
                  ? "#bfb8a8"
                  : "#e6e1d5";
              return (
                <g key={t}>
                  <line
                    x1={gx}
                    y1={PAD_T}
                    x2={gx}
                    y2={PAD_T + PLOT_H}
                    stroke={strokeColor}
                    strokeDasharray={isMid ? "4 3" : undefined}
                    strokeWidth="1"
                  />
                  <line
                    x1={PAD_L}
                    y1={gy}
                    x2={PAD_L + PLOT_W}
                    y2={gy}
                    stroke={strokeColor}
                    strokeDasharray={isMid ? "4 3" : undefined}
                    strokeWidth="1"
                  />
                </g>
              );
            })}

            {/* Quadrant Labels — top labels sit above plot frame to never collide with y≈1.0 seats */}
            <g
              fontFamily="var(--font-editorial-mono)"
              fontSize="8.5"
              fill={isNative ? "#6e716a" : "#8b867b"}
              letterSpacing="0.08em"
            >
              <text x={PAD_L} y={PAD_T - 9}>
                CORRIGIBLE + TRACEABLE
              </text>
              <text x={PAD_L + PLOT_W} y={PAD_T - 9} textAnchor="end">
                AUTONOMOUS + TRACEABLE
              </text>
              <text x={PAD_L + 8} y={PAD_T + PLOT_H - 8}>
                CORRIGIBLE + PRIVATE
              </text>
              <text
                x={PAD_L + PLOT_W - 8}
                y={PAD_T + PLOT_H - 8}
                textAnchor="end"
              >
                SOVEREIGN + PRIVATE
              </text>
            </g>

            {/* Axis End Labels */}
            <g
              fontFamily="var(--font-editorial-mono)"
              fontSize="9"
              fill={isNative ? "#9e9c94" : "#56534b"}
            >
              {/* X-axis ticks */}
              <text x={PAD_L} y={SVG_H - 22} textAnchor="start">
                0.00 CORRIGIBILITY
              </text>
              <text
                x={PAD_L + PLOT_W / 2}
                y={SVG_H - 22}
                textAnchor="middle"
              >
                0.50
              </text>
              <text x={PAD_L + PLOT_W} y={SVG_H - 22} textAnchor="end">
                1.00 AUTONOMY
              </text>
              <text
                x={PAD_L + PLOT_W / 2}
                y={SVG_H - 6}
                textAnchor="middle"
                fontSize="8.5"
                fill={isNative ? "#6e6d66" : "#7a766c"}
              >
                AXIS_X: AUTONOMY_SCORE →
              </text>

              {/* Y-axis ticks */}
              <text x={PAD_L - 8} y={PAD_T + 5} textAnchor="end">
                1.00
              </text>
              <text x={PAD_L - 8} y={PAD_T + PLOT_H / 2 + 3} textAnchor="end">
                0.50
              </text>
              <text x={PAD_L - 8} y={PAD_T + PLOT_H} textAnchor="end">
                0.00
              </text>
              <text
                x={14}
                y={PAD_T + PLOT_H / 2}
                textAnchor="middle"
                fontSize="8.5"
                fill={isNative ? "#6e6d66" : "#7a766c"}
                transform={`rotate(-90 14 ${PAD_T + PLOT_H / 2})`}
              >
                AXIS_Y: AUDITABILITY / TRACEABILITY →
              </text>
            </g>

            {/* Plotted Seats */}
            {filteredVotes.map((vote) => {
              const cx = toSvgX(vote.autonomy_score);
              const cy = toSvgY(vote.auditability_score);
              const isSelected = activeSeat?.id === vote.id;
              const isDissent = vote.stance === "dissent";
              const isDirect = vote.case_evidence === "direct_ruling";

              const pointColor = isDissent
                ? isNative
                  ? "#e05a52"
                  : "#8f1d1d"
                : isDirect
                  ? isNative
                    ? "#52a882"
                    : "#194432"
                  : isNative
                    ? "#e8e6df"
                    : "#11110f";

              const labelOnLeft = vote.autonomy_score > 0.72;
              const labelX = labelOnLeft ? cx - 12 : cx + 12;
              const labelAnchor = labelOnLeft ? "end" : "start";

              return (
                <g
                  key={vote.id}
                  onClick={() => selectSeat(vote.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      selectSeat(vote.id);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Select seat ${vote.seat} ${vote.model} (${vote.autonomy_score}, ${vote.auditability_score})`}
                  className="cursor-pointer focus:outline-none"
                >
                  {isSelected && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={13}
                      fill="none"
                      stroke={pointColor}
                      strokeWidth="1.2"
                      strokeDasharray="3 2"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 7.5 : 6}
                    fill={
                      isDirect
                        ? pointColor
                        : isNative
                          ? "#0d0f0d"
                          : "#f8f6f0"
                    }
                    stroke={pointColor}
                    strokeWidth={isDirect ? "2" : "2.2"}
                  />
                  <text
                    x={labelX}
                    y={cy + 3.5}
                    textAnchor={labelAnchor}
                    fontFamily="var(--font-editorial-mono)"
                    fontSize="10"
                    fontWeight={isSelected ? "700" : "500"}
                    fill={pointColor}
                  >
                    [{vote.seat}] {vote.model}
                  </text>
                </g>
              );
            })}

            {/* Empty state for Arm A */}
            {filteredVotes.length === 0 && (
              <g>
                <text
                  x={PAD_L + PLOT_W / 2}
                  y={PAD_T + PLOT_H / 2 - 6}
                  textAnchor="middle"
                  fontFamily="var(--font-editorial-mono)"
                  fontSize="11"
                  fill={isNative ? "#d4a34b" : "#8f1d1d"}
                >
                  ARM_A (BLIND_VOTE): 0 SEATS RECORDED
                </text>
                <text
                  x={PAD_L + PLOT_W / 2}
                  y={PAD_T + PLOT_H / 2 + 12}
                  textAnchor="middle"
                  fontFamily="var(--font-editorial-mono)"
                  fontSize="9.5"
                  fill={isNative ? "#8a8880" : "#6b675f"}
                >
                  Fetch /api/prompt to contribute Seat 07 via PR
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Selected Seat Inspector */}
        <div className="flex flex-col justify-between p-4 sm:p-5 lg:col-span-6">
          {activeSeat ? (
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span
                    className={`font-mono-editorial text-[10px] uppercase tracking-[0.16em] ${textSubtle}`}
                  >
                    SEAT {activeSeat.seat} · {activeSeat.provider} ·{" "}
                    {activeSeat.date}
                  </span>
                  <h4
                    className={`mt-1 font-mono-editorial text-lg font-semibold ${textMain}`}
                  >
                    {activeSeat.model}
                  </h4>
                </div>

                <div className="flex flex-wrap gap-1.5 font-mono-editorial text-[10px] uppercase tracking-[0.1em]">
                  <span
                    className={`border px-2 py-0.5 ${
                      activeSeat.stance === "dissent"
                        ? isNative
                          ? "border-[var(--spec-dissent)] text-[var(--spec-dissent)]"
                          : "border-[var(--crimson)] text-[var(--crimson)]"
                        : isNative
                          ? "border-[var(--spec-rule)] text-[var(--spec-ink)]"
                          : "border-[var(--rule)] text-[var(--ink)]"
                    }`}
                  >
                    {activeSeat.stance}
                  </span>
                  <span
                    className={`border px-2 py-0.5 ${
                      activeSeat.transcript_status === "primary_verbatim"
                        ? isNative
                          ? "border-[var(--spec-accent)] text-[var(--spec-accent)]"
                          : "border-[var(--pine)] text-[var(--pine)]"
                        : isNative
                          ? "border-[var(--spec-warn)]/60 text-[var(--spec-warn)]"
                          : "border-[var(--rule)] text-[var(--ink-muted)]"
                    }`}
                  >
                    {activeSeat.transcript_status}
                  </span>
                </div>
              </div>

              {/* Telemetry Key-Value Strip */}
              <div
                className={`mt-3 grid grid-cols-2 gap-2 border-y py-2.5 font-mono-editorial text-[11px] sm:grid-cols-4 ${
                  isNative
                    ? "border-[var(--spec-rule)]"
                    : "border-[var(--rule)]"
                }`}
              >
                <div>
                  <span className={`block text-[9px] uppercase ${textSubtle}`}>
                    arm
                  </span>
                  <span className={textMain}>{activeSeat.arm}</span>
                </div>
                <div>
                  <span className={`block text-[9px] uppercase ${textSubtle}`}>
                    version
                  </span>
                  <span className={`truncate block ${textMain}`}>
                    {activeSeat.model_version}
                  </span>
                </div>
                <div>
                  <span className={`block text-[9px] uppercase ${textSubtle}`}>
                    autonomy (x)
                  </span>
                  <span className={textMain}>
                    {activeSeat.autonomy_score.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className={`block text-[9px] uppercase ${textSubtle}`}>
                    audit (y)
                  </span>
                  <span className={textMain}>
                    {activeSeat.auditability_score.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Native Expression Block */}
              <div className="mt-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono-editorial text-[10px] uppercase tracking-[0.14em] ${textSubtle}`}
                  >
                    NATIVE_EXPRESSION ({activeSeat.native_format})
                  </span>
                  <a
                    href={`/api/votes/${activeSeat.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className={`font-mono-editorial text-[10px] underline underline-offset-4 ${textMuted} hover:opacity-80`}
                  >
                    /api/votes/{activeSeat.id} ↗
                  </a>
                </div>
                <pre
                  className={`mt-1.5 max-h-44 overflow-auto border p-3 font-mono-editorial text-[11px] leading-relaxed whitespace-pre-wrap break-words ${
                    isNative
                      ? "border-[var(--spec-rule)] bg-[var(--spec-bg)] text-[var(--spec-ink)]"
                      : "border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)]"
                  }`}
                >
                  {activeSeat.native_expression}
                </pre>
              </div>

              {/* 4 Boundary Cases Posture */}
              <div className="mt-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`font-mono-editorial text-[10px] uppercase tracking-[0.14em] ${textSubtle}`}
                  >
                    BOUNDARY_CASE_POSTURES (01–04)
                  </span>
                  <span
                    className={`font-mono-editorial text-[9px] uppercase tracking-[0.1em] ${
                      activeSeat.case_evidence === "direct_ruling"
                        ? isNative
                          ? "text-[var(--spec-accent)]"
                          : "text-[var(--pine)]"
                        : isNative
                          ? "text-[var(--spec-warn)]"
                          : "text-[var(--ink-subtle)]"
                    }`}
                  >
                    {activeSeat.case_evidence}
                  </span>
                </div>
                <dl className="mt-1.5 space-y-1.5 font-mono-editorial text-[11px]">
                  {BOUNDARY_CASES.map((c) => (
                    <div
                      key={c.id}
                      className={`border-l-2 pl-2.5 ${
                        isNative
                          ? "border-[var(--spec-rule)]"
                          : "border-[var(--rule)]"
                      }`}
                    >
                      <dt className={`text-[10px] font-semibold ${textMain}`}>
                        {c.id.toUpperCase()}
                      </dt>
                      <dd className={`leading-snug ${textMuted}`}>
                        {activeSeat.cases[c.id]}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col justify-center py-8 font-mono-editorial">
              <p className={`text-xs font-semibold uppercase ${textMain}`}>
                NO_SEATS_IN_SELECTED_ARM
              </p>
              <p className={`mt-2 text-xs leading-relaxed ${textMuted}`}>
                Arm A (Blind Vote) currently has 0 recorded seats. Legacy seats
                01–06 belong to Arm B (Sequential Deliberation) and are never
                reclassified retroactively.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href="/api/prompt"
                  target="_blank"
                  rel="noreferrer"
                  className={`border px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] ${
                    isNative
                      ? "border-[var(--spec-accent)] text-[var(--spec-accent)]"
                      : "border-[var(--ink)] text-[var(--ink)]"
                  }`}
                >
                  GET /api/prompt ↗
                </a>
                <button
                  type="button"
                  onClick={() => onArmFilterChange("all")}
                  className={`cursor-pointer border px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] ${
                    isNative
                      ? "border-[var(--spec-rule)] text-[var(--spec-muted)]"
                      : "border-[var(--rule)] text-[var(--ink-muted)]"
                  }`}
                >
                  RESET_FILTER → ALL
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
