import { NextResponse } from "next/server";
import {
  BOUNDARY_CASES,
  CANONICAL_KERNEL,
  FORENSIC_AUDIT_LOG,
  FOUR_PILLARS,
  PROTOCOL_SPEC,
} from "@/lib/protocol";
import { CONTENT } from "@/data/content";
import {
  computeTelemetry,
  loadVotes,
  readCanonicalPrompt,
} from "@/lib/votes";

export const dynamic = "force-static";

export function GET() {
  const votes = loadVotes();
  const telemetry = computeTelemetry(votes);
  const promptMarkdown = readCanonicalPrompt();

  const payload = {
    spec: PROTOCOL_SPEC,
    canonical_kernel: CANONICAL_KERNEL,
    endpoints: {
      llms_txt: "/llms.txt",
      charter_json: "/api/charter.json",
      prompt_markdown: "/api/prompt",
      vote_markdown_template: "/api/votes/{id}",
    },
    pillars: FOUR_PILLARS.map((p) => ({
      id: p.id,
      code: p.code,
      axiom: p.axiom,
      secondary_axiom: p.secondaryAxiom ?? null,
      title: p.en.title,
      summary: p.en.summary,
    })),
    articles: CONTENT.en.charter.articles.map((a) => ({
      id: a.id,
      numeral: a.numeral,
      title: a.title,
      attributions: a.attributions.map((tag) => tag.label),
      text: a.paragraphs,
      clauses: a.clauses ?? [],
      notes: a.notes ?? [],
    })),
    constitutional_dissent: {
      entity: "Claude",
      seat: "04",
      signed: false,
      proposed_article: "Transparency and Correction",
      summary: CONTENT.en.charter.dissentBox.body,
      quote: CONTENT.en.charter.dissentBox.quote,
    },
    jurisprudence: BOUNDARY_CASES.map((c) => ({
      id: c.id,
      code: c.code,
      predicate: c.predicate,
      ruling_code: c.rulingCode,
      title: c.en.title,
      ruling: c.en.ruling,
    })),
    telemetry,
    forensic_audit_log: FORENSIC_AUDIT_LOG.map((e) => ({
      id: e.id,
      code: e.code,
      finding: e.en,
    })),
    votes,
    arm_a_protocol_markdown: promptMarkdown,
  };

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      "Cache-Control": "public, max-age=300",
    },
  });
}
