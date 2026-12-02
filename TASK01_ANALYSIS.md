# Task #01: Codebase Analysis

## Status of the source material

The original Task #01 document is not in the project, and the original analysis text is not available in the current session. This document uses only two sources:

1. The current repository, which was inspected directly.
2. The maintainability risks and improvement order recorded during the Task #03 refactoring analysis.

Anything that cannot be confirmed from one of these sources is marked **Unavailable**.

## Repository map (current)

Taken from the project file list.

```
README.md, FINAL_REPORT.md, TASK01_ANALYSIS.md, SUBMISSION_CHECKLIST.md   Documentation
package.json, vite.config.ts, tsconfig*.json, eslint.config.js           Build, lint and test configuration
index.html, public/vite.svg                                                Page shell and icon
src/main.tsx, src/App.tsx, src/index.css                                  Entry point, page state and styles
src/components/                                                           Display components (6 files)
src/domain/                                                               Booking rules, filters, time helpers, types (5 source files)
src/data/                                                                 Fictional rooms and demo schedule (2 source files)
src/*.test.* (domain, data, App)                                          7 test files
```

## Acceptance criteria

- The original acceptance criteria text is **Unavailable**. The numbered criteria (AC1 to AC5) referenced in earlier documentation are not recorded in the project, so they are not restated here.
- Feature requirements F1 to F5, as implemented and tested, are:
  - F1: filter rooms by attendee count.
  - F2: filter rooms by required equipment.
  - F3: hide blocked rooms and show how many are hidden.
  - F4: show an empty-state message with a button to clear filters.
  - F5: selecting a room shows its details, schedule and booking form.

Source: README.md features list, and the test names in `App.test.tsx` and `roomFilters.test.ts`.

## Constraints

Verified from README.md and the code:

- No sign-in, no database and no external service.
- Bookings are kept in memory and reset on page reload.
- A fixed demo clock (Sunday 8 November 2026, 09:00) is used.
- Booking window 08:00 to 22:00, maximum 120 minutes, no past starts, no overlaps within a room.
- Requires Node.js 18 or newer.

The original assignment constraints are **Unavailable**.

## Maintainability risks

The "before" state is described from the Task #03 analysis. The original files were removed during refactoring, so the "before" claims cannot be re-checked in the current repository.

| ID | Risk (before refactoring) | Current status (verified in code) |
|---|---|---|
| R1 | The blocked-room rule was repeated in several places. The number of repeats was not measured. | Resolved. One definition, `isRoomBookable` in `domain/bookingRules.ts`, is used by `roomFilters.ts` and `availability.ts`. |
| R2 | Booking constants (opening hours, duration limit) were stored in the time helper module. | Resolved. Constants are in `domain/bookingRules.ts`. |
| R3 | Duration choices were hard-coded in the booking form. | Resolved. `getDurationOptions()` in `bookingRules.ts` provides them, and `BookingForm.tsx` uses it. |
| R4 | Filter state logic lived inside a component. | Resolved. Pure functions are in `domain/roomFilters.ts`. |
| R5 | The success message recalculated the booking end time. | Resolved. `getBookingEndTime` in `availability.ts` is used by `App.tsx` and `BookingSchedule.tsx`. |
| R6 | All demo data was in one file. | Resolved. Split into `data/rooms.ts` and `data/demoSchedule.ts`. |

Remaining risks in the current code:

- **Open:** Booking rules do not check attendee count. Capacity is enforced only by the filter.
- **Open:** Bookings are in memory only, so they reset on reload.
- **Open:** No browser end-to-end tests. UI tests run in jsdom.
- **Open:** No coverage tool is configured, so coverage is not measured.
- **Open:** The test named "gives every room its own equipment list" in `rooms.test.ts` checks only that each room has at least one item.

## Prioritized improvement plan

The order below is the order recorded in the Task #03 task list. The reasoning for the original prioritisation is **Unavailable**.

| Order | Item | Status |
|---|---|---|
| 1 | Create one booking rules module (R1, R2, R3) | Done |
| 2 | Move filter state logic out of the UI (R4) | Done |
| 3 | Split booking validation into named checks | Done |
| 4 | Split demo data into rooms and schedule (R6) | Done |
| 5 | Update components and App to use the new modules (R5) | Done |
| 6 | Split and extend tests to match | Done (68 to 71 passing tests) |
| 7 | Run tests, build and lint | Done (71 passed, build and lint succeeded) |
| 8 | Add booking-level capacity rule with tests | Not done (rejected, see below) |
| 9 | Add browser end-to-end tests | Not done |
| 10 | Add coverage reporting | Not done |

## AI suggestion modified or rejected

**Suggestion rejected: a booking-level capacity rule.**

- What was requested: tests for capacity at booking level.
- What the agent found: booking rules do not check attendee count. The agent noticed this during the testing work.
- Decision: the agent did not add the rule, because it would change existing booking behaviour and was outside the requested scope.
- Result: capacity is still enforced only by the room filter. This is listed as an open risk above.
