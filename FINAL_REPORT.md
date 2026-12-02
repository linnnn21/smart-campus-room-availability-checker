
# Software Engineering — Assignment #05
## AI-Assisted Repository Customization, Agent Readiness and Software Risk Governance

**Project:** Smart Campus Room Availability Checker  
**Date:** November 23, 2026  
**Repository type:** React and TypeScript application

---

# 1. Task 01 — Repository Analysis

## 1.1 Project Overview

Smart Campus Room Availability Checker is a small web application that allows users to view study rooms, filter rooms, inspect room details and manage demonstration bookings.

The application uses fictional room data and in-memory bookings. It does not include authentication, a backend or an external database.

## 1.2 Repository Structure

- `src/App.tsx` — main application component and application state.
- `src/components/` — reusable UI components.
- `src/domain/` — booking validation, availability, filtering and time utilities.
- `src/data/` — room information and demonstration schedule.
- `package.json` — dependencies and project scripts.
- `AGENTS.md` — repository instructions for AI coding agents.
- `README.md` — project overview and setup instructions.

## 1.3 Baseline Verification

The following commands were executed:

| Command | Baseline result |
|---|---|
| `npm test` | 107 tests passed across 10 test files |
| `npm run build` | Successful |
| `npm run lint` | Successful |
| `npm audit` | 13 vulnerabilities reported |

## 1.4 Identified Weaknesses

1. Dependency security: the initial dependency audit reported 13 vulnerabilities, including critical issues.
2. Data persistence: bookings are stored in memory and are lost after reloading the application.
3. Test coverage limitations: automated tests use Vitest and do not provide browser-level end-to-end verification.

## 1.5 Facts and Assumptions

**Confirmed facts:**
- The project uses React, TypeScript and Vite.
- Automated tests are executed with Vitest.
- Booking data is stored in memory.
- The project has no authentication or external database.
- The initial test suite contained 107 passing tests.

**Assumptions and limitations:**
- The application is intended as an academic demonstration rather than a production booking service.
- No production deployment or real user data was verified.
- The absence of browser-level end-to-end tests limits confidence in real-browser behavior.

---

# 2. Task 02 — Repository Instructions

A root-level `AGENTS.md` file was created.

It documents:
- Project purpose and architecture.
- Setup instructions.
- Safe development and verification commands.
- Coding conventions.
- Booking constraints.
- Testing requirements.
- Forbidden actions.
- Human review requirements.

The instructions require agents to preserve existing booking behavior, avoid unnecessary dependencies and obtain approval before destructive or high-impact changes.

---

# 3. Task 03 — Maintainability and Refactoring Decision

## 3.1 Maintainability Review

The project separates UI components, domain logic and data.

Booking validation and availability logic are located in the domain layer rather than being duplicated across UI components.

## 3.2 Pattern Evaluation

The project benefits from separation of concerns and small, focused domain functions.

A formal design pattern was not introduced because the existing architecture already provides a clear separation between presentation, business rules and data.

Introducing an additional pattern would add complexity without providing a clear improvement.

## 3.3 Decision

No large refactoring was performed. The existing architecture was preserved to reduce regression risk and keep the assignment focused on repository safety and maintainability.

---

# 4. Task 04 — AI-Assisted Risk Review

The repository was reviewed for technical, security and operational risks.

| ID | Category | Finding | Classification |
|---|---|---|---|
| F-01 | Security | Dependency audit reported vulnerable packages, including critical Tinypool advisories. | Confirmed |
| F-02 | Data integrity | In-memory bookings are lost after application reload. | Confirmed |
| F-03 | Testing | No browser-level end-to-end test workflow was identified. | Confirmed |
| F-04 | Business logic | Booking requests do not include attendee count, so booking validation does not verify room capacity against the requested number of attendees. | Confirmed |
| F-05 | Operational | A production deployment and production security configuration were not verified. | Unsupported |

The findings were classified using repository code, package audit output and available project configuration.

Unsupported findings were not treated as established defects.

---

# 5. Task 05 — Risk Register

Likelihood and impact use a scale from 1 (low) to 3 (high).

Risk score = Likelihood × Impact.

| ID | Risk | Cause and consequence | Component | Evidence | L | I | Score | Mitigation | Owner |
|---|---|---|---|---|---:|---:|---:|---|---|
| R-01 | Vulnerable dependencies | Vulnerable development dependencies may expose the development toolchain to known security issues. | Dependencies | `npm audit` | 3 | 3 | 9 | Apply compatible updates and plan a separately tested major upgrade. | Developer |
| R-02 | Booking data loss | In-memory storage causes bookings to disappear after reload. | Booking state | Application architecture | 3 | 2 | 6 | Introduce persistent storage only in a separately approved future change. | Developer |
| R-03 | Missing capacity validation | Booking requests do not contain attendee count, so capacity cannot be checked during booking. | Booking domain | `BookingRequest` type and booking form | 2 | 2 | 4 | Define requirements and implement capacity validation in a future task. | Developer |
| R-04 | Missing browser E2E tests | Unit and component tests cannot guarantee all real-browser interactions. | Testing | Test configuration and package scripts | 2 | 2 | 4 | Add browser-level tests in a future task. | QA |
| R-05 | Production configuration unknown | Production deployment and security settings have not been verified. | Deployment | No verified deployment evidence | 1 | 3 | 3 | Perform a deployment and configuration review before production use. | Maintainer |

## Top Two Confirmed Risks

**R-01 — Dependency vulnerabilities**

This is the highest-priority risk because the package audit identified known vulnerabilities, including critical Tinypool advisories.

**R-02 — Booking data loss**

This is a confirmed limitation because bookings are stored in memory and are not persisted between application sessions.

---

# 6. Task 06 — Agent Readiness Audit

Scoring:
1 — Baseline  
2 — Documented  
3 — Agent-ready

| Area | Score | Evidence / Missing Evidence |
|---|---:|---|
| Project purpose | 3 | Documented in README and AGENTS.md |
| Architecture | 3 | Main components and domain structure documented |
| Setup instructions | 3 | npm installation and development commands documented |
| Safe commands | 3 | Testing, build and lint commands documented |
| Coding conventions | 2 | General conventions documented; detailed examples could be improved |
| Business constraints | 3 | Booking constraints documented |
| Testing guidance | 3 | Required verification commands documented |
| Security guidance | 2 | Restrictions documented; dependency upgrade policy could be more detailed |
| Human review | 3 | Human review required before high-impact actions |

**Total: 25/27**

The repository is documented sufficiently for a constrained AI coding task. Additional integration and deployment documentation would improve readiness.

---

# 7. Task 07 — Implemented Risk Mitigations

Two focused mitigations were implemented.

## 7.1 Mitigation 1 — Dependency Updates

The command `npm audit fix` was executed without the `--force` option.

The audit count decreased from 13 vulnerabilities to 6 vulnerabilities.

The remaining issues involve packages in the Vite and Vitest toolchain, including Tinypool.

A forced upgrade was not applied because npm indicated that it would require potentially breaking major-version changes.

## 7.2 Mitigation 2 — Stronger Room Data Test

The test in `src/data/rooms.test.ts` was strengthened.

Previously, the test checked only that every room had at least one equipment item.

The improved test checks that different rooms do not share the same equipment array reference.

This improves the test's ability to detect accidental sharing of mutable data.

## 7.3 Final Verification

After the changes, the following checks were executed:

| Command | Final result |
|---|---|
| `npm test` | 107 tests passed, 10 test files passed |
| `npm run build` | Successful |
| `npm run lint` | Successful |
| `npm audit` | 6 vulnerabilities remain |

No forced dependency upgrade was performed.

## 7.4 Residual Risk

The dependency security risk remains open. The remaining vulnerabilities require a separately planned and tested toolchain upgrade.

The in-memory booking limitation also remains unchanged.

---

# 8. Task 08 — Hypothetical Background Agent Task

## Proposed Task

Ask an AI coding agent to improve automated test coverage for room filtering without changing booking behavior.

## Isolation

The task must be performed in a separate Git branch or isolated worktree created from the reviewed baseline.

## Allowed Files

- `src/domain/roomFilters.ts`
- `src/domain/roomFilters.test.ts`

## Allowed Commands

- `npm test`
- `npm run lint`
- `npm run build`

## Restrictions

The agent must not:
- Modify booking validation or availability rules.
- Modify dependencies.
- Delete existing tests.
- Change application data.
- Access secrets or personal information.
- Commit, merge or deploy changes without human approval.
- Modify files outside the approved scope.

## Required Deliverables

- Short explanation of the change.
- List of modified files.
- Tests added or updated.
- Test, build and lint results.
- Known limitations.

## Human Review and Rollback

A human reviewer must inspect the diff and verify all checks before accepting the work.

If the change causes regressions, the isolated branch or worktree can be discarded without affecting the reviewed baseline.

---

# 9. Task 09 — Release Decision

## Decision: CONDITIONAL GO

The application is suitable for an academic demonstration under the current conditions.

Evidence:
- All 107 automated tests pass.
- The production build succeeds.
- ESLint reports no errors.
- Repository instructions are documented.
- The dependency audit was reduced from 13 to 6 vulnerabilities.

However, the application is not approved for production use.

Conditions before production:
1. Resolve or formally assess the remaining dependency vulnerabilities.
2. Introduce persistent booking storage if booking data must survive reloads.
3. Review booking capacity requirements.
4. Add browser-level end-to-end testing.
5. Perform a production security and deployment review.

---

# 10. Task 10 — AI Use Reflection

AI tools were used during this assignment to assist with repository analysis, documentation, test improvement and software risk assessment.

The AI-assisted review helped identify security issues reported by the dependency audit, limitations of in-memory booking storage and gaps in the existing testing approach. AI assistance was also used to prepare repository instructions and organize the risk register.

However, AI-generated recommendations were not accepted automatically. The dependency audit output was checked directly in the terminal. The proposed forced dependency upgrade was rejected because it could introduce breaking changes to the existing Vite and Vitest setup.

A focused test improvement was selected instead of a large refactoring. This decision reduced the scope of changes and helped preserve the existing application behavior.

The final test, build and lint commands were executed locally. Their results were used as evidence rather than relying on AI-generated claims.

One important lesson from this assignment is that AI coding agents need clear repository instructions, restricted permissions and human supervision. An agent may produce technically plausible changes that still violate project constraints or introduce regressions.

AI is useful for accelerating analysis and repetitive documentation, but responsibility for security decisions, code review and release approval remains with the human developer.

---

# Appendix A — AI Evidence

Evidence collected during the assignment:

1. Repository inspection and project structure review.
2. Initial test, build and lint results.
3. Initial dependency audit showing 13 vulnerabilities.
4. Creation of the root-level AGENTS.md file.
5. Dependency update using `npm audit fix` without `--force`.
6. Updated room equipment independence test.
7. Final test output showing 107 passing tests.
8. Final successful production build.
9. Final successful lint check.
10. Final dependency audit showing 6 remaining vulnerabilities.

Screenshots of terminal verification and relevant repository files should be included with the submission.

---

# Appendix B — Final Project Status

| Item | Status |
|---|---|
| README.md | Updated |
| AGENTS.md | Created |
| Repository analysis | Completed |
| Risk review | Completed |
| Risk register | Completed |
| Agent readiness audit | Completed |
| Two focused mitigations | Implemented |
| Final tests | Passed |
| Final build | Passed |
| Final lint | Passed |
| Remaining dependency risks | Documented |
| Release decision | Conditional Go |
