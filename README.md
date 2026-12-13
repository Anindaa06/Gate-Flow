# Gate-Flow

**Fast, tamper-proof event entry and live attendance, built for AWS CodeQuest · Track 5: Gate Pass.**

Faculty create an event and generate a unique, signed QR. Students scan it from the same app. Every scan updates a live headcount, and check-ins keep working on weak internet by queueing locally and syncing later.

---

## Hackathon Context

| | |
|---|---|
| **Event** | AWS CodeQuest — *Think big. Code smart. Win Big!* |
| **Organiser** | AWS Student Builder Group, Kalinga Institute of Industrial Technology (KIIT) |
| **Date** | 13 December 2026 (track guide revealed at 10:00 am) |
| **Venue** | C 211 & C 212, Campus 25, KIIT |
| **Our track** | **Track 5: Gate Pass** (one track per team) |

---

## Track 5: Gate Pass — The Brief

| | |
|---|---|
| **Core problem** | Entry lines are slow, attendance is taken on paper and proxy entries slip through. |
| **Who it affects** | Gate volunteers, participants and faculty who need attendance. |
| **Take care** | A screenshot of a ticket must work only once. Plan for weak internet at the gate. |

**Idea sparks from the guide**
- A signed QR ticket scanned from any phone, with a live headcount.
- Check-in that keeps working on weak internet and syncs later.
- An attendance export for faculty after each event.

---

## Our Solution

### Roles
| Role | What they can do |
|---|---|
| **Faculty** | Register / log in, create events, generate signed QR tickets, view the live headcount dashboard, export attendance. |
| **Student** | Register / log in, view event details, scan the event QR to check in, see check-in status. |

Role-based login is the core of the app: the system recognises whether a user is faculty or a student and shows only the actions that role is allowed to perform.

### Features
**Core**
- Role-based authentication (faculty and student)
- Faculty-generated, unique, signed QR per event
- Student QR scan from within the same application
- Live headcount of checked-in participants

**Anti-proxy and reliability**
- One-time QR validity — a screenshot or reused QR is rejected
- Duplicate-scan warning ("already checked in")
- Event QR time window — scans outside the start/end time are rejected
- Offline-first check-in — scans are queued on the device on weak internet and synced later, with a visible sync status (e.g. "Queued (3 pending)" → "Synced")

**Faculty tools**
- Live dashboard: headcount, check-in timeline, attendance percentage
- Attendance export (CSV / PDF) after each event

---

## Architecture (AWS)

**Starter services listed in the guide for this track:** API Gateway, Lambda, DynamoDB, SES, Amplify Hosting
**"Go further" services:** KMS, Cognito, DynamoDB Streams, Athena, S3

| Layer | Service |
|---|---|
| Frontend hosting | Amplify Hosting |
| API | API Gateway |
| Compute | Lambda |
| Database | DynamoDB |
| Email (optional confirmation) | SES |
| Ticket signing | KMS |
| Auth / roles | Cognito |
| Live updates / analytics | DynamoDB Streams, Athena |

---

## Current Status

### Done
- **Frontend** — React + Vite app with role-based mock login and registration.
- **Mock data** — One fictional faculty account, 10 fictional student accounts with demo roll numbers, and upcoming, live, and ended events.
- **Faculty workspace** — Event listing and creation, rotating mock QR for live events, attendance headcount/timeline, and CSV export from seeded data.
- **Student pages** — Event discovery and details backed by the shared mock data; the scan screen currently provides a simulated confirmation.
- **API integration prep** — API contract and `npm run seed:demo` for creating the three demo events through `POST /events` with a faculty ID token.

### Not yet built
- A deployed backend connected to API Gateway, Lambda, and DynamoDB, or production authentication with Cognito.
- Camera-based student QR scanning and server-side check-in.
- Offline scan queue and background synchronization.
- Production hosting and persistent event/attendance data.

---

## Rules from the Guide (All Tracks)

- Any idea that solves the track's problem is welcome; judging uses the **same rubric for every track**.
- **Do not collect real personal, medical or payment data.** Use made-up sample data only.
- **Database:** DynamoDB or RDS for PostgreSQL. **Do not use Aurora.**

---

## Tech Stack

- **Frontend:** React, Vite
- **Backend:** AWS Lambda, API Gateway
- **Database:** Amazon DynamoDB
- **Hosting:** AWS Amplify Hosting

---

## Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/Anindaa06/Gate-Flow.git
cd Gate-Flow

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open the link shown in the terminal (usually `http://localhost:5173`).

If the app needs environment variables (API URL, region), copy `.env.example` to `.env` and fill in the values. Never commit real keys.

### Working with the team
```bash
git pull origin main      # get the latest code before starting
git add .
git commit -m "describe the change"
git push origin main
```

---

## Team

Built by the Gate-Flow team at KIIT for AWS CodeQuest 2026.

| Name | Role |
|---|---|
| Aninda ([@Anindaa06](https://github.com/Anindaa06)) | |
| | |
| | |
| | |