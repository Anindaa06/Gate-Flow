# Gate-Flow demo script (about 3 minutes)

Use mock mode (`VITE_USE_MOCK=true`, the default). The fictional faculty login is `faculty@example.invalid` and the student login is `student01@example.invalid`; both use `demo-pass-123`.

1. **Faculty login (0:00–0:20).** Sign in with the faculty demo button and point out the shared event workspace.
2. **Create an event (0:20–0:45).** Choose **Create event**, enter a title, venue, description, and future start/end times, then save. The event appears in the faculty event list.
3. **Show the rotating QR (0:45–1:15).** Open the seeded live event, **Open Lab Showcase: Ideas in Motion**, and select **QR**. The mock QR renews every 25 seconds and its token expires after 30 seconds.
4. **Student scan (1:15–1:40).** Sign out, use the student demo button, open **Scan ticket**, and choose **Simulate successful check-in**. Camera scanning is not connected in this preview; this action shows a confirmation only.
5. **Live headcount (1:40–2:00).** Sign back in as faculty, open the live event’s **Attendance** tab, and show its seeded headcount and check-in timeline. The simulated student confirmation does not change this count.
6. **Offline scan and later sync (2:00–2:30).** Explain the intended weak-network flow: accept an eligible scan locally, then sync it when connectivity returns. The offline queue and background sync are not implemented yet, so present this as planned behavior—not a completed live interaction. The API contract documents the scan-time grace window.
7. **Export attendance (2:30–3:00).** Return to the live event and choose **Export attendance**. Mock mode downloads a CSV populated with fictional check-in records.

## Optional API event seed

The script sends the same three event records to `POST /events`. Provide a faculty ID token without committing it:

```powershell
$env:VITE_API_BASE_URL = "https://your-api.example"
$env:COGNITO_ID_TOKEN = "<faculty-id-token>"
npm run seed:demo
```
