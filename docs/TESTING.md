# Gate-Flow test checklist

## How to run

1. Install dependencies: `npm install`
2. Start the app in mock mode: `VITE_USE_MOCK=true npm run dev`
   - In PowerShell, use `$env:VITE_USE_MOCK="true"; npm run dev`.
3. Open the local URL printed by Vite.
4. Sign in with a demo account:
   - Faculty: `alex.morgan@gateflow.demo` / `gateflow123`
   - Student: `jamie.smith@gateflow.demo` / `gateflow123`

The mock mode uses made-up sample data and keeps mock changes in memory (mock accounts and login state use browser storage). The outcomes and API names below follow [API_CONTRACT.md](./API_CONTRACT.md).

**Run note:** This checklist was assessed against the mock implementation and the mock dev server was started from the terminal. Browser interactions, camera scanning, and real mobile viewport checks were not possible in this run. “Pass” indicates the relevant code path is present; “Fail” indicates missing behavior or a check that could not be verified.

| Test | Steps | Expected result | Pass/Fail |
|---|---|---|---|
| Faculty login | Sign in with the faculty demo account. | Login succeeds and opens the faculty workspace. | Pass — mock account and role-based redirect are implemented. |
| Student login | Sign in with the student demo account. | Login succeeds and opens the student workspace. | Pass — mock account and role-based redirect are implemented. |
| Role-based page access | While signed in as faculty, open `/student`; then sign in as student and open `/faculty`. | Each user is redirected to their own role’s home page; neither can open the other role’s pages. | Pass — protected routes enforce the role. |
| Faculty event creation | As faculty, choose **Create event**, enter event details, and submit. | A new event is created and appears in faculty and student event lists. | Fail — the form only shows a success toast and navigates to a hard-coded event. |
| QR rotation and projector mode | Open a faculty event’s check-in display. Leave it open for over 30 seconds, then switch to fullscreen projector mode. | A new QR token appears every 30 seconds; the display can be shown fullscreen. | Fail — neither a faculty QR/token display nor rotation/projector controls are implemented. |
| Student ticket and first check-in | As a student, open an event, get a ticket, and scan that event’s current QR once. | The ticket is issued and the scan returns `CHECKED_IN`; attendance increases once. | Fail — ticket creation exists, but there is no event QR flow connecting the faculty display to student check-in. |
| Duplicate scan | Scan the same valid ticket again after a successful check-in. | The result is `ALREADY_CHECKED_IN`; the attendance count does not increase again. | Pass — the mock attendance service rejects an already checked-in ticket. |
| Expired QR | Scan a QR token after its 30-second validity period and grace window. | The result is `EXPIRED_QR`; attendance is unchanged. | Fail — mock check-in does not validate QR expiry. |
| Outside event time window | Scan a valid QR before the event starts or after it ends. | The result is `OUTSIDE_WINDOW`; attendance is unchanged. | Fail — mock check-in does not enforce the event time window. |
| Invalid QR | Scan text that is not a valid `gateflow:<token>` QR. | The result is `INVALID_QR`; attendance is unchanged. | Pass — malformed QR text maps to `INVALID_QR`. |
| Student has no ticket | Scan an event QR while signed in as a student without a ticket for that event. | The result is `NO_TICKET`; attendance is unchanged. | Pass — the mock scan handler returns `NO_TICKET` when no matching ticket exists. |
| Offline check-in and sync | Disconnect the network, scan a valid event QR, then reconnect. | Check-in is queued, the banner says “Queued,” and after sync says “All synced.” | Fail — there is no offline queue, sync process, or status banner. |
| Live headcount | Keep the faculty event view open and check in a student from another session/device. | The displayed headcount updates within about 3 seconds. | Fail — the faculty event statistics are hard-coded and do not refresh. |
| Attendance search | Open the faculty attendance table and search for an attendee by name or roll number. | Matching records appear and non-matching records are filtered out. | Fail — the attendance table is a placeholder and has no search behavior. |
| Attendance CSV export | Choose the faculty attendance export action. | A CSV containing the event’s attendance records downloads. | Fail — the export button is not wired to an export action. |
| Faculty mobile layout | Open the faculty workspace on a narrow phone viewport and use its navigation and event pages. | Content remains readable, controls are usable, and there is no horizontal overflow. | Fail — mobile viewport behavior was not verified in this terminal-only run. |
| Student mobile layout | Open the student workspace on a narrow phone viewport and use events, ticket, and scan pages. | Content remains readable, controls are usable, and there is no horizontal overflow. | Fail — mobile viewport behavior was not verified in this terminal-only run. |

## Issues found

1. Event creation does not persist event details or add an event to either role’s event list.
2. Faculty check-in QR generation, 30-second token rotation, and fullscreen projector mode are missing.
3. The ticket UI shows a ticket code but does not connect it to an event QR; the student scan flow cannot complete the contract’s normal ticket check-in flow.
4. Mock check-in does not validate QR expiry or enforce the event start/end window, so `EXPIRED_QR` and `OUTSIDE_WINDOW` are not produced.
5. Offline check-in queueing, retry/sync behavior, and the “Queued” / “All synced” status banner are missing.
6. Faculty headcount and attendance data are static; there is no live update within the requested interval.
7. The faculty attendance view is a placeholder. Search and CSV export are not implemented or connected to the attendance/export endpoints.
8. Faculty and student mobile layouts still need hands-on viewport testing; that check was not performed because browser/computer-use tools were excluded.
