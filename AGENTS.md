
# AGENTS.md

## 1. Project Purpose

Smart Campus Room Availability Checker is a React and TypeScript application for viewing room availability, filtering rooms and managing demo bookings.

The application uses fictional room and booking data. It has no backend, authentication or external database.

## 2. Architecture

- `src/App.tsx` — main application component and UI state.
- `src/components/` — reusable UI components.
- `src/domain/` — booking validation, availability, filtering and time utilities.
- `src/data/` — room information and demo schedule.
- `src/*.test.*` — automated tests.
- `package.json` — dependencies and project scripts.

Keep business rules inside the domain layer. Do not duplicate booking validation in UI components.

## 3. Setup

Requirements:
- Node.js 18 or newer.
- npm.

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

## 4. Safe Commands

Allowed commands:

- `npm test`
- `npm run build`
- `npm run lint`
- `npm run dev`
- `npm audit`
- `npm install` when dependencies are unchanged or explicitly approved.

## 5. Coding Conventions

- Use TypeScript and React.
- Prefer small, reusable functions.
- Keep business logic separate from presentation.
- Use descriptive function and variable names.
- Add tests for changes to booking rules.
- Avoid unnecessary dependencies.
- Preserve existing project architecture.

## 6. Booking Constraints

Preserve these existing rules:

- Booking hours: 08:00–22:00.
- Maximum booking duration: 120 minutes.
- Past bookings are rejected.
- Overlapping bookings in the same room are rejected.
- Blocked rooms cannot be booked.
- The deterministic availability checker remains the source of truth.
- Demo bookings are stored in memory.

## 7. Forbidden Actions

AI agents must not:

- Access, expose or upload secrets or personal data.
- Deploy to production.
- Execute destructive commands.
- Delete project files without approval.
- Modify dependencies without human approval.
- Change booking rules without explicit approval.
- Introduce external services or databases without approval.
- Commit or merge changes without human review.

## 8. Testing Requirements

After code changes, run:

```bash
npm test
npm run build
npm run lint
```

Review all test failures before accepting changes.

Do not claim that a test passed unless it was actually executed.

## 9. Human Review

Every AI-generated change must be inspected by a human.

Review the code diff, verify affected functionality and approve changes before merging or deployment.
