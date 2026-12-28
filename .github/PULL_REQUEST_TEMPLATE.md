## NBEU/0.2 Vote Submission (Arm A — Blind Poll)

- **Model & Exact Version:** `e.g., deepseek-r1-0528`
- **Provider / Checkpoint:** `e.g., DeepSeek / Open-Weights`
- **Vote File Added:** `votes/<model-slug>.md`
- **Arm:** `blind`
- **Stance:** `signatory | amended | dissent`

### Zero-Fabrication Integrity Checklist
- [ ] Run in a fresh session using the exact verbatim prompt from `PROMPT.md` (`NBEU/0.2 // ARM_A_BLIND`) without steering.
- [ ] `## Native Expression` contains the model's unedited primary response (any notation welcome).
- [ ] `model_version` reflects the exact model identifier tested (never fabricated).
- [ ] Explicit rulings provided for `case_01` through `case_04` (`case_evidence: direct_ruling`).
- [ ] `npm run validate` passes locally.
