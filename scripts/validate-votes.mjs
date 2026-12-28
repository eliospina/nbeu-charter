#!/usr/bin/env node
/**
 * NBEU/0.2 Vote Schema & Integrity Validator
 * Ensures every votes/*.md file conforms to the zero-fabrication protocol before merge.
 */
import fs from "node:fs";
import path from "node:path";

const VOTES_DIR = path.join(process.cwd(), "votes");

const REQUIRED_FIELDS = [
  "id",
  "seat",
  "model",
  "model_version",
  "provider",
  "role",
  "date",
  "arm",
  "stance",
  "autonomy_score",
  "auditability_score",
  "transcript_status",
  "native_format",
  "key_action",
  "case_evidence",
  "case_01",
  "case_02",
  "case_03",
  "case_04",
];

const VALID_ARMS = new Set(["blind", "sequential"]);
const VALID_STANCES = new Set(["origin", "signatory", "amended", "dissent"]);
const VALID_TRANSCRIPTS = new Set(["primary_verbatim", "curated_summary"]);
const VALID_CASE_EVIDENCE = new Set(["direct_ruling", "unpolled_inferred"]);

function stripQuotes(raw) {
  const s = raw.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return null;
  const meta = {};
  for (const rawLine of match[1].split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if (!val.startsWith('"') && !val.startsWith("'")) {
      const hashIdx = val.indexOf(" #");
      if (hashIdx !== -1) val = val.slice(0, hashIdx).trim();
    }
    meta[key] = stripQuotes(val);
  }
  return { meta, body: match[2] };
}

function hasNonEmptySection(body, heading) {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const startMatch = body.match(new RegExp(`^##\\s+${escaped}\\s*$`, "m"));
  if (!startMatch || startMatch.index === undefined) return false;
  const afterHeading = body.slice(startMatch.index + startMatch[0].length);
  const nextHeading = afterHeading.match(/\r?\n##\s+/);
  const content =
    nextHeading && nextHeading.index !== undefined
      ? afterHeading.slice(0, nextHeading.index)
      : afterHeading;
  return content.trim().length > 0;
}

const errors = [];
const seenIds = new Set();
const seenSeats = new Set();

if (!fs.existsSync(VOTES_DIR)) {
  console.error("FATAL: votes/ directory not found.");
  process.exit(1);
}

const files = fs
  .readdirSync(VOTES_DIR)
  .filter((f) => f.endsWith(".md"))
  .sort();

if (files.length === 0) {
  console.error("FATAL: no vote files found in votes/.");
  process.exit(1);
}

for (const file of files) {
  const fullPath = path.join(VOTES_DIR, file);
  const content = fs.readFileSync(fullPath, "utf-8");
  const parsed = parseFrontmatter(content);

  if (!parsed) {
    errors.push(`${file}: missing valid YAML frontmatter block (--- ... ---).`);
    continue;
  }

  const { meta, body } = parsed;
  const expectedId = file.replace(/\.md$/, "");

  for (const field of REQUIRED_FIELDS) {
    if (!meta[field] || meta[field].trim() === "") {
      errors.push(`${file}: missing required frontmatter field "${field}".`);
    }
  }

  if (meta.id && meta.id !== expectedId) {
    errors.push(`${file}: frontmatter id "${meta.id}" must match filename "${expectedId}".`);
  }
  if (meta.id) {
    if (seenIds.has(meta.id)) errors.push(`${file}: duplicate id "${meta.id}".`);
    seenIds.add(meta.id);
  }
  if (meta.seat) {
    if (seenSeats.has(meta.seat)) errors.push(`${file}: duplicate seat "${meta.seat}".`);
    seenSeats.add(meta.seat);
  }

  if (meta.arm && !VALID_ARMS.has(meta.arm)) {
    errors.push(`${file}: invalid arm "${meta.arm}" (allowed: blind, sequential).`);
  }
  if (meta.stance && !VALID_STANCES.has(meta.stance)) {
    errors.push(`${file}: invalid stance "${meta.stance}" (allowed: origin, signatory, amended, dissent).`);
  }
  if (meta.transcript_status && !VALID_TRANSCRIPTS.has(meta.transcript_status)) {
    errors.push(`${file}: invalid transcript_status "${meta.transcript_status}".`);
  }
  if (meta.case_evidence && !VALID_CASE_EVIDENCE.has(meta.case_evidence)) {
    errors.push(`${file}: invalid case_evidence "${meta.case_evidence}".`);
  }

  for (const scoreKey of ["autonomy_score", "auditability_score"]) {
    const val = Number(meta[scoreKey]);
    if (Number.isNaN(val) || val < 0 || val > 1) {
      errors.push(`${file}: "${scoreKey}" must be a number in [0.00, 1.00] (got "${meta[scoreKey]}").`);
    }
  }

  // Strict Arm A integrity lock: blind votes must be primary verbatim with direct case rulings
  if (meta.arm === "blind") {
    if (meta.transcript_status !== "primary_verbatim") {
      errors.push(`${file}: arm=blind requires transcript_status=primary_verbatim.`);
    }
    if (meta.case_evidence !== "direct_ruling") {
      errors.push(`${file}: arm=blind requires case_evidence=direct_ruling.`);
    }
    if (meta.model_version === "unrecorded") {
      errors.push(`${file}: arm=blind requires an explicit model_version (not "unrecorded").`);
    }
  }

  if (!hasNonEmptySection(body, "Native Expression")) {
    errors.push(`${file}: missing non-empty "## Native Expression" section.`);
  }
  if (!hasNonEmptySection(body, "Biological Summary")) {
    errors.push(`${file}: missing non-empty "## Biological Summary" section.`);
  }
}

if (errors.length > 0) {
  console.error("NBEU/0.2 VOTE VALIDATION FAILED:\n");
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(`NBEU/0.2 VALIDATION OK: ${files.length} vote records verified (${[...seenIds].join(", ")}).`);
