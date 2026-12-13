# Gate-Flow API Contract
Base URL: VITE_API_BASE_URL. All requests send "Authorization: Bearer <Cognito ID token>". Cognito groups: faculty, student. All responses are JSON with CORS enabled. Errors: { "error": "message" } with a proper status code.

POST /participants (student, faculty) body {name, email, rollNo?, role} -> {participantId}
POST /events (faculty) body {title, venue, description, startTime, endTime} (ISO times) -> {eventId}
GET /events -> {events:[{eventId,title,venue,description,startTime,endTime,checkedInCount}]}
GET /events/{eventId} -> one event object
GET /events/{eventId}/qr (faculty) -> {token, expiresAt}  (token valid 30 seconds; QR text = "gateflow:" + token)
POST /tickets (student) body {eventId} -> {ticketId, status}
GET /tickets?eventId= (student) -> {ticket: {ticketId,status} | null}
POST /checkin (student) body {eventId, token, scannedAt} -> {result: "CHECKED_IN" | "ALREADY_CHECKED_IN" | "EXPIRED_QR" | "NO_TICKET" | "OUTSIDE_WINDOW" | "INVALID_QR", checkedInCount}
GET /events/{eventId}/attendance (faculty) -> {count, records:[{participantId,name,rollNo,checkInTime}]}
GET /events/{eventId}/export (faculty) -> {url} (presigned CSV link)

Rules: participantID equals the Cognito user sub. A student can check in once per event. A scan made offline is accepted if scannedAt falls inside the token's 30s window plus 10s grace. All data is made-up sample data.
