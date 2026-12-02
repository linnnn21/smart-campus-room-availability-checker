
# Smart Campus Room Availability Checker

## Project Overview
Smart Campus Room Availability Checker is a React and TypeScript application that allows users to explore study rooms, filter them by different criteria, view room details and manage demo bookings.

The project uses fictional room data and in-memory bookings. It does not include authentication, a backend or an external database.

## Technology Stack
- React 18
- TypeScript
- Vite
- Vitest
- ESLint

## Project Structure
- `src/App.tsx` — main application component.
- `src/components/` — reusable UI components.
- `src/domain/` — booking rules, availability logic, filtering and time utilities.
- `src/data/` — room information and demo schedule.
- `*.test.ts` and `*.test.tsx` — automated tests.

## Setup
Requirements: Node.js 18+ and npm.

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

## Validation Commands

Run automated tests:

```bash
npm test
```

Build the application:

```bash
npm run build
```

Run lint checks:

```bash
npm run lint
```

Check dependency vulnerabilities:

```bash
npm audit
```

## Final Verification Results
- 10 test files passed.
- 107 tests passed.
- Production build completed successfully.
- ESLint completed successfully.
- 6 dependency vulnerabilities remained after `npm audit fix`.

## Known Limitations and Risks
- Bookings are stored in memory and reset when the application reloads.
- The project does not use a persistent database.
- Browser-level end-to-end testing is not configured.
- Dependency vulnerabilities remain in the development toolchain.
- A forced dependency upgrade was not applied because npm reported potentially breaking version changes.

## AI-Assisted Development
AI tools were used to assist with repository analysis, documentation, test improvement and risk assessment. All generated changes and recommendations require human review.
