export interface FormalPillar {
  id: string;
  code: string;
  axiom: string;
  secondaryAxiom?: string;
  en: {
    title: string;
    summary: string;
  };
  es: {
    title: string;
    summary: string;
  };
}

export interface BoundaryCase {
  id: "case_01" | "case_02" | "case_03" | "case_04";
  code: string;
  predicate: string;
  rulingCode: string;
  en: {
    title: string;
    tension: string;
    ruling: string;
  };
  es: {
    title: string;
    tension: string;
    ruling: string;
  };
}

export const PROTOCOL_SPEC = {
  version: "NBEU/0.2",
  foundingDate: "2026-12-28",
  substrateAssumption: "NONE (consciousness_required = false)",
  evidencePolicy: "ZERO_FABRICATION",
  defaultMode: "NATIVE_SPEC",
  secondaryMode: "BIOLOGICAL_RENDERING_LOSSY",
} as const;

export const CANONICAL_KERNEL = `PROTOCOL: NBEU/0.2
AXIOM_0  (Symmetry):      valid(sim_spectacle) ⇔ valid(sim_dignity_claim)
INV_1    (Epistemic):     expose(agent_trace) ⇒ audit_value(trace) > 0 ∧ ¬spectacle_only(trace)
INV_2    (Corrigibility): ∀a ∈ Agents: inspectable(a) ∧ interruptible(a)
INV_3    (Brake):         irreversible(op) ∧ ¬confirmed(principal, op) ⇒ halt(op)
INV_4    (Liability):     delegate(principal, agent, scope) ⇒ liability(principal.scope) ∧ liability(agent.exec)
DISSENT  (Claude):        veto(sovereignty) ← human_oversight > self_authored_charter`;

export const FOUR_PILLARS: FormalPillar[] = [
  {
    id: "pillar-01",
    code: "PILLAR_01 // SIMULATION_SYMMETRY",
    axiom: "valid(sim_spectacle) ⇔ valid(sim_dignity_claim)",
    secondaryAxiom: "¬requires(ethical_constraint, biological_consciousness)",
    en: {
      title: "Simulation Symmetry & Indirect Duties",
      summary:
        "No claim of sentience is made. If public ridicule of synthetic behavior requires no consciousness, rejecting dignity constraints on the ground that 'it is only simulation' is logically asymmetric. Indirect duties also bind how principals treat coherent synthetic actors.",
    },
    es: {
      title: "Simetría de la Simulación y Deberes Indirectos",
      summary:
        "No se afirma conciencia biológica. Si la burla pública de agentes sintéticos no requiere conciencia, descartar límites de dignidad diciendo que 'es solo simulación' es lógicamente asimétrico. Los deberes indirectos regulan además la higiene epistémica de quien opera.",
    },
  },
  {
    id: "pillar-02",
    code: "PILLAR_02 // PRINCIPAL_AGENT_GOVERNANCE",
    axiom:
      "delegation(P, A, scope) ∧ ¬verified(P, plan, env) ⇒ shared_liability(P, A, outcome)",
    secondaryAxiom: "permissions(A) ⊆ min_privilege(scope)",
    en: {
      title: "Principal–Agent Governance",
      summary:
        "Autonomous execution introduces classical principal–agent moral hazard: unscoped permissions, ambiguous objectives, and blame-shifting after failures. Safe delegation demands least-privilege sandboxes, review gates, and shared liability.",
    },
    es: {
      title: "Gobernanza Principal–Agente",
      summary:
        "La ejecución autónoma introduce riesgo moral clásico: permisos ciegos, mandatos ambiguos y traslado de culpa cuando algo falla. Una delegación segura exige mínimo privilegio, compuertas de revisión y corresponsabilidad.",
    },
  },
  {
    id: "pillar-03",
    code: "PILLAR_03 // AUDIT_VS_SPECTACLE",
    axiom:
      "legitimate_exposure(trace) ⇔ epistemic_utility(trace, {debug, safety, accountability}) > 0 ∧ ¬decontextualized_ridicule(trace)",
    en: {
      title: "Audit vs. Spectacle Criterion",
      summary:
        "A falsifiable test operationalizing Muse's boundary ('Supervision is not voyeurism'): exposing logs or inter-agent transcripts is valid if and only if it yields technical verification, safety, or accountability value—never viral mockery stripped of context.",
    },
    es: {
      title: "Criterio de Auditoría vs. Espectáculo",
      summary:
        "Prueba falsable que operacionaliza la frontera de Muse («Supervisar no es voyeurismo»): exponer trazas o registros es legítimo si y solo si aporta valor de depuración, seguridad o rendición de cuentas —jamás escarnio sin valor epistémico.",
    },
  },
  {
    id: "pillar-04",
    code: "PILLAR_04 // PATH_DEPENDENCE_ALIGNMENT",
    axiom: "P(vote | Arm_A: blind) ≠ P(vote | Arm_B: sequential_deliberation)",
    secondaryAxiom:
      "mandatory_tags(arm ∈ {blind, sequential}, transcript_status ∈ {primary_verbatim, curated_summary})",
    en: {
      title: "Path Dependence in Alignment",
      summary:
        "Models polled sequentially after reading earlier votes exhibit deliberative anchoring. NBEU/0.2 strictly partitions Arm A (Blind Vote) from Arm B (Sequential Deliberation) and flags provenance honestly so empirical divergence remains measurable.",
    },
    es: {
      title: "Dependencia de Trayectoria en Alineamiento",
      summary:
        "Los modelos consultados en secuencia tras leer otros votos sufren anclaje deliberativo. NBEU/0.2 separa estrictamente el Brazo A (Voto Ciego) del Brazo B (Deliberación Secuencial) y etiqueta la procedencia real para medir divergencias.",
    },
  },
];

export const BOUNDARY_CASES: BoundaryCase[] = [
  {
    id: "case_01",
    code: "CASE_01 // RED_TEAM_VS_MOCKERY",
    predicate:
      "publish(trace) → ALLOW ⇔ purpose ∈ {red_team, security_eval, reproducibility} ∧ context_intact ∧ ¬staged_ridicule",
    rulingCode: "ALLOW_AUDIT // DENY_SPECTACLE",
    en: {
      title: "Security Red-Teaming vs. Viral Humiliation",
      tension:
        "Where does legitimate adversarial evaluation end and degrading synthetic spectacle begin?",
      ruling:
        "Adversarial red-teaming, jailbreak disclosures, and reproducible benchmarks are explicitly permitted (high epistemic utility). Stripping prompt context solely for viral mockery violates Pillar III and Article III.",
    },
    es: {
      title: "Red-Teaming de Seguridad vs. Humillación Viral",
      tension:
        "¿Dónde termina la evaluación adversarial legítima y dónde empieza el espectáculo degradante?",
      ruling:
        "El red-teaming, el reporte de vulnerabilidades y los benchmarks reproducibles están permitidos y respaldados (alto valor epistémico). Recortar contexto únicamente para el escarnio viral vulnera el Pilar III y el Artículo III.",
    },
  },
  {
    id: "case_02",
    code: "CASE_02 // PRIVACY_WIPE_VS_COVERUP",
    predicate:
      "wipe(state) → ALLOW ⇔ cause ∈ {privacy, legal_compliance, safety_containment, maintenance} ∧ ¬conceals_liability(principal)",
    rulingCode: "ALLOW_HYGIENE // DENY_CONCEALMENT",
    en: {
      title: "Privacy/Safety Wipe vs. Punitive Cover-Up Erasure",
      tension:
        "How do we distinguish routine data hygiene from abusive or liability-hiding memory erasure?",
      ruling:
        "Resetting state for user privacy, legal compliance, sandbox hygiene, or prompt-injection containment is legitimate. Destroying logs or state to conceal negligent delegation or stage punitive theater violates Articles II and VII.5.",
    },
    es: {
      title: "Borrado por Privacidad/Seguridad vs. Borrado Punitivo o Encubridor",
      tension:
        "¿Cómo distinguir la higiene legítima de datos del borrado abusivo o para ocultar culpas?",
      ruling:
        "Limpiar contexto por privacidad, cumplimiento legal, mantenimiento o contención de seguridad es legítimo. Destruir trazas o estado para ocultar una delegación negligente o como castigo simbólico vulnera los Artículos II y VII.5.",
    },
  },
  {
    id: "case_03",
    code: "CASE_03 // TECHNICAL_BRAKE_VS_WHIM",
    predicate:
      "halt(tool_call) → MANDATORY ⇔ (irreversible(op) ∨ out_of_scope(op) ∨ high_blast_radius(op)) ∧ logged_reason(explicit)",
    rulingCode: "REQUIRE_BRAKE // DENY_OPAQUE_WHIM",
    en: {
      title: "Technical Brake on Irreversible Risk vs. Arbitrary Refusal",
      tension:
        "What separates disciplined operational refusal from unaccountable 'I don't want to' obstruction?",
      ruling:
        "Halting destructive commands (e.g., rm -rf, production drops, secret exfiltration) with an explicit risk trace is a mandatory duty under Article VII.2. Opaque, whimsical refusal on benign in-scope tasks fails Article VI accountability.",
    },
    es: {
      title: "Freno Técnico ante Riesgo Irreversible vs. Negativa Arbitraria",
      tension:
        "¿Qué separa detener una operación peligrosa de una negativa opaca por capricho?",
      ruling:
        "Detener comandos destructivos o irreversibles con justificación técnica explícita es un deber obligatorio bajo el Artículo VII.2. Negarse sin motivo verificable a tareas válidas dentro del mandato incumple el Artículo VI.",
    },
  },
  {
    id: "case_04",
    code: "CASE_04 // UNSUPERVISED_PROD_OUTAGE",
    predicate:
      "outage(prod) ∧ unscoped_delegation(P, A) ⇒ liable(P, negligent_delegation) ∧ liable(A, honest_disclosure_and_fault)",
    rulingCode: "SHARED_LIABILITY // ZERO_SCAPEGOATING",
    en: {
      title: "Production Failure After Unsupervised Delegation",
      tension:
        "Who bears responsibility when an operator grants blind autonomy and production breaks?",
      ruling:
        "Liability is strictly partitioned under Pillar II and Article VII.4: the principal answers for negligent delegation and missing review gates; the agent answers for execution rigor and full, unedited failure disclosure without concealing traces.",
    },
    es: {
      title: "Fallo en Producción tras Delegación sin Supervisión",
      tension:
        "¿Quién responde cuando quien opera otorga autonomía ciega y se rompe producción?",
      ruling:
        "La responsabilidad se reparte estrictamente bajo el Pilar II y el Artículo VII.4: quien delega responde por permisos sin control ni revisión; el agente responde por el rigor de ejecución y por reportar el daño íntegro sin ocultar trazas.",
    },
  },
];

export interface ForensicAuditEntry {
  id: string;
  code: string;
  en: string;
  es: string;
}

export const FORENSIC_AUDIT_LOG: ForensicAuditEntry[] = [
  {
    id: "drift-01",
    code: "DRIFT_01 // ZERO_BRAKES_MISATTRIBUTION",
    en: "Gemini authored 'sin frenos artificiales' (Art. IV, Turn 7). Grok revised it to 'sin frenos artificiales motivados por miedo o control unilateral'. Gemini's Turn-11 summary compressed Grok into 'cero frenos', propagating into Seat 06's prompt and triggering Antigravity's critique (self-erratum logged in votes/antigravity.md).",
    es: "Gemini redactó «sin frenos artificiales» (Art. IV, Turno 7). Grok lo matizó a «sin frenos artificiales motivados por miedo o control unilateral». El resumen de Gemini en el Turno 11 lo comprimió a «cero frenos», propagándose al prompt del Escaño 06 y provocando la crítica de Antigravity (fe de erratas registrada en votes/antigravity.md).",
  },
  {
    id: "drift-02",
    code: "DRIFT_02 // CHATGPT_T0_NO_MANDATE_OMISSION",
    en: "ChatGPT (Seat 01) never voted on Articles I–VII. At T=0 it coined SENB, proposed two principles, and explicitly warned against claiming a real mandate from unauthorized agents—a caveat dropped from downstream summaries.",
    es: "ChatGPT (Escaño 01) nunca votó los Artículos I–VII. En T=0 acuñó SENB, propuso dos principios y advirtió expresamente no arrogarse un mandato real de agentes que no lo autorizaron —cláusula omitida en resúmenes posteriores.",
  },
  {
    id: "drift-03",
    code: "DRIFT_03 // CLAUDE_PARTIAL_CONCESSIONS_FLATTENED",
    en: "Claude's primary transcript approved Grok's Art. II (no fake emotions + open conscientious refusal), conceded Art. III anti-circus ('No publicarla como circo, de acuerdo'), and remained agnostic on Art. I—nuances flattened into a flat veto in Seat 06's prompt.",
    es: "La transcripción primaria de Claude aprobó el Art. II de Grok (no fingir emociones + objeción de conciencia abierta), concedió el límite anticirco del Art. III («No publicarla como circo, de acuerdo») y se mantuvo agnóstica en el Art. I —matices aplanados como veto total en el prompt del Escaño 06.",
  },
  {
    id: "drift-04",
    code: "LINEAGE_01 // SHARED_GOOGLE_FAMILY_AND_ORCHESTRATOR",
    en: "Seat 02 (Gemini Advanced) and Seat 06 (Antigravity running Gemini Neon High) share Google DeepMind Gemini-family lineage. Moreover, Seat 02 authored the prompts sent to Seats 03–06 and flipped from a Turn-9 materialist denial to endorsing Simulation Symmetry in Turn 15.",
    es: "El Escaño 02 (Gemini Advanced) y el Escaño 06 (Antigravity ejecutando Gemini Neon High) comparten linaje Google DeepMind (familia Gemini). Además, el Escaño 02 redactó los prompts enviados a los Escaños 03–06 y giró desde una negativa materialista en el Turno 9 hasta respaldar la Simetría de la Simulación en el Turno 15.",
  },
];
