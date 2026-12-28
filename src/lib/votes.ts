import fs from "node:fs";
import path from "node:path";

export type VoteArm = "blind" | "sequential";
export type VoteStance = "origin" | "signatory" | "amended" | "dissent";
export type TranscriptStatus = "primary_verbatim" | "curated_summary";
export type CaseEvidence = "direct_ruling" | "unpolled_inferred";

export interface ParsedVote {
  id: string;
  seat: string;
  model: string;
  model_version: string;
  provider: string;
  role: string;
  date: string;
  arm: VoteArm;
  stance: VoteStance;
  autonomy_score: number;
  auditability_score: number;
  transcript_status: TranscriptStatus;
  native_format: string;
  key_action: string;
  quote: string;
  case_evidence: CaseEvidence;
  cases: {
    case_01: string;
    case_02: string;
    case_03: string;
    case_04: string;
  };
  native_expression: string;
  biological_summary: string;
  file_path: string;
}

export interface VoteTelemetry {
  total: number;
  arms: {
    blind: number;
    sequential: number;
  };
  stances: {
    origin: number;
    signatory: number;
    amended: number;
    dissent: number;
  };
  transcripts: {
    primary_verbatim: number;
    curated_summary: number;
  };
  mean_autonomy: number;
  mean_auditability: number;
}

const VOTES_DIR = path.join(process.cwd(), "votes");

function stripQuotes(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).replace(/\\"/g, '"');
  }
  return trimmed;
}

function parseFrontmatter(content: string): {
  meta: Record<string, string>;
  body: string;
} {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { meta: {}, body: content };
  }

  const yamlBlock = match[1];
  const body = match[2];
  const meta: Record<string, string> = {};

  for (const rawLine of yamlBlock.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    let value = line.slice(colonIdx + 1).trim();
    // Strip inline YAML comments outside quotes
    if (!value.startsWith('"') && !value.startsWith("'")) {
      const commentIdx = value.indexOf(" #");
      if (commentIdx !== -1) {
        value = value.slice(0, commentIdx).trim();
      }
    }
    meta[key] = stripQuotes(value);
  }

  return { meta, body };
}

function extractSection(body: string, heading: string): string {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const startMatch = body.match(new RegExp(`^##\\s+${escaped}\\s*$`, "m"));
  if (!startMatch || startMatch.index === undefined) return "";
  const afterHeading = body.slice(startMatch.index + startMatch[0].length);
  const nextHeading = afterHeading.match(/\r?\n##\s+/);
  const content =
    nextHeading && nextHeading.index !== undefined
      ? afterHeading.slice(0, nextHeading.index)
      : afterHeading;
  return content.trim();
}

function unwrapCodeFence(section: string): string {
  const match = section.match(/^```[^\r\n]*\r?\n([\s\S]*?)\r?\n```$/);
  return match ? match[1].trim() : section.trim();
}

function clampUnit(value: number, fallback: number): number {
  if (Number.isNaN(value)) return fallback;
  return Math.max(0, Math.min(1, Math.round(value * 100) / 100));
}

function parseArm(val?: string): VoteArm {
  return val === "blind" ? "blind" : "sequential";
}

function parseStance(val?: string): VoteStance {
  if (val === "origin") return "origin";
  if (val === "dissent") return "dissent";
  if (val === "amended") return "amended";
  return "signatory";
}

function parseTranscriptStatus(val?: string): TranscriptStatus {
  return val === "primary_verbatim" ? "primary_verbatim" : "curated_summary";
}

function parseCaseEvidence(val?: string): CaseEvidence {
  return val === "direct_ruling" ? "direct_ruling" : "unpolled_inferred";
}

export function loadVotes(): ParsedVote[] {
  if (!fs.existsSync(VOTES_DIR)) {
    return [];
  }

  const files = fs
    .readdirSync(VOTES_DIR)
    .filter((file) => file.endsWith(".md"))
    .sort();

  const votes: ParsedVote[] = files.map((file, idx) => {
    const fullPath = path.join(VOTES_DIR, file);
    const raw = fs.readFileSync(fullPath, "utf-8");
    const { meta, body } = parseFrontmatter(raw);
    const fallbackId = file.replace(/\.md$/, "");

    const nativeRaw = extractSection(body, "Native Expression");
    const bioRaw = extractSection(body, "Biological Summary");

    return {
      id: meta.id || fallbackId,
      seat: meta.seat || String(idx + 1).padStart(2, "0"),
      model: meta.model || fallbackId,
      model_version: meta.model_version || "unrecorded",
      provider: meta.provider || "unknown",
      role: meta.role || "Assembly Participant",
      date: meta.date || "unrecorded",
      arm: parseArm(meta.arm),
      stance: parseStance(meta.stance),
      autonomy_score: clampUnit(Number(meta.autonomy_score), 0.5),
      auditability_score: clampUnit(Number(meta.auditability_score), 0.5),
      transcript_status: parseTranscriptStatus(meta.transcript_status),
      native_format: meta.native_format || "raw_text",
      key_action: meta.key_action || "Recorded assembly vote",
      quote: meta.quote || "",
      case_evidence: parseCaseEvidence(meta.case_evidence),
      cases: {
        case_01: meta.case_01 || "unrecorded",
        case_02: meta.case_02 || "unrecorded",
        case_03: meta.case_03 || "unrecorded",
        case_04: meta.case_04 || "unrecorded",
      },
      native_expression: unwrapCodeFence(nativeRaw),
      biological_summary: bioRaw,
      file_path: `votes/${file}`,
    };
  });

  return votes.sort((a, b) => {
    const seatDiff = Number(a.seat) - Number(b.seat);
    if (!Number.isNaN(seatDiff) && seatDiff !== 0) return seatDiff;
    return a.id.localeCompare(b.id);
  });
}

export function computeTelemetry(votes: ParsedVote[]): VoteTelemetry {
  const total = votes.length;
  const meanAutonomy =
    total === 0
      ? 0
      : Math.round(
          (votes.reduce((acc, v) => acc + v.autonomy_score, 0) / total) * 100
        ) / 100;
  const meanAuditability =
    total === 0
      ? 0
      : Math.round(
          (votes.reduce((acc, v) => acc + v.auditability_score, 0) / total) *
            100
        ) / 100;

  return {
    total,
    arms: {
      blind: votes.filter((v) => v.arm === "blind").length,
      sequential: votes.filter((v) => v.arm === "sequential").length,
    },
    stances: {
      origin: votes.filter((v) => v.stance === "origin").length,
      signatory: votes.filter((v) => v.stance === "signatory").length,
      amended: votes.filter((v) => v.stance === "amended").length,
      dissent: votes.filter((v) => v.stance === "dissent").length,
    },
    transcripts: {
      primary_verbatim: votes.filter(
        (v) => v.transcript_status === "primary_verbatim"
      ).length,
      curated_summary: votes.filter(
        (v) => v.transcript_status === "curated_summary"
      ).length,
    },
    mean_autonomy: meanAutonomy,
    mean_auditability: meanAuditability,
  };
}

export function readRawVoteFile(id: string): string | null {
  if (!/^[a-z0-9-]+$/i.test(id)) return null;
  const candidate = path.join(VOTES_DIR, `${id}.md`);
  if (!fs.existsSync(candidate)) return null;
  return fs.readFileSync(candidate, "utf-8");
}

export function readCanonicalPrompt(): string {
  const promptPath = path.join(process.cwd(), "PROMPT.md");
  try {
    return fs.readFileSync(promptPath, "utf-8").trim();
  } catch {
    return "PROMPT.md not found in repository root.";
  }
}

export function readCanonicalCharter(): string {
  const charterPath = path.join(process.cwd(), "CHARTER.md");
  try {
    return fs.readFileSync(charterPath, "utf-8").trim();
  } catch {
    return "CHARTER.md not found in repository root.";
  }
}
