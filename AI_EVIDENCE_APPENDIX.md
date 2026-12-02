
# AI Evidence Appendix — Assignment #05

## 1. AI Tool
- Tool: ChatGPT
- Model: GPT-6
- Purpose: Repository analysis, risk review, documentation and test improvement.

## 2. Prompts and Outputs

### Prompt 1 — Repository Analysis
Request: Analyze the existing Smart Campus project structure, identify weaknesses and distinguish confirmed facts from assumptions.

Output: Repository structure, architecture observations and candidate risks.

Human verification: Project files and package scripts were inspected locally. Test, build and lint commands were executed.

### Prompt 2 — Repository Instructions
Request: Prepare repository-level instructions for an AI coding agent, including safe commands and prohibited actions.

Output: AGENTS.md content.

Human verification: Instructions were reviewed and saved in the repository root.

### Prompt 3 — Risk Review
Request: Identify security, correctness, maintainability and operational risks.

Output: Candidate findings and risk classifications.

Human verification: Dependency findings were checked using npm audit. Application limitations were checked against project code.

### Prompt 4 — Dependency Mitigation
Request: Assess safe dependency updates without introducing breaking changes.

Output: Recommendation to use npm audit fix without --force.

Human verification: The command was executed. Vulnerabilities decreased from 13 to 6. Remaining vulnerabilities were documented.

### Prompt 5 — Test Improvement
Request: Improve the room equipment list test so it verifies independent array references.

Output: A stronger test in src/data/rooms.test.ts.

Human verification: The test suite was executed again. All 107 tests passed.

## 3. Human Decisions

- Rejected npm audit fix --force because it proposed potentially breaking major-version upgrades.
- Preserved existing booking behavior.
- Avoided introducing unnecessary design patterns.
- Accepted the focused test improvement.
- Documented remaining dependency vulnerabilities instead of claiming they were fully resolved.

## 4. Verification Evidence

Final local results:
- npm test: 107 tests passed across 10 files.
- npm run build: successful.
- npm run lint: successful.
- npm audit: 6 vulnerabilities remained.

## 5. Limitations

AI recommendations were reviewed by the student. Terminal output and repository files were used as verification evidence. No AI-generated test results were accepted without local execution.
