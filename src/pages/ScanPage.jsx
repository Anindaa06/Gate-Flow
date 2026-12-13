import { Html5Qrcode } from 'html5-qrcode'
import { AlertTriangle, ArrowLeft, CheckCircle2, CircleHelp, Clock3, ShieldX, TicketX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiFetch } from '../services/api.js'
import { mockStore } from '../services/mockStore.js'
import { markAttendance } from '../services/attendanceService.js'
import { USE_MOCK_SERVICES } from '../services/mockUtils.js'
import { queueCheckin } from '../offline/queue.js'

const outcomes = {
  CHECKED_IN: { icon: CheckCircle2, title: 'You’re checked in!', message: 'Your attendance has been confirmed.', tone: 'success' },
  ALREADY_CHECKED_IN: { icon: CircleHelp, title: 'Already checked in', message: 'Your attendance was recorded earlier.', tone: 'info' },
  EXPIRED_QR: { icon: Clock3, title: 'QR code expired', message: 'Ask the event team to show a fresh QR code.', tone: 'warning' },
  NO_TICKET: { icon: TicketX, title: 'No ticket found', message: 'Get a ticket for this event before checking in.', tone: 'warning' },
  OUTSIDE_WINDOW: { icon: Clock3, title: 'Check-in is closed', message: 'This QR code is outside its check-in window.', tone: 'warning' },
  INVALID_QR: { icon: ShieldX, title: 'Invalid QR code', message: 'This code could not be verified for Gate-Flow.', tone: 'error' },
}

export default function ScanPage() {
  const scanner = useRef(null)
  const handling = useRef(false)
  const [cameraError, setCameraError] = useState('')
  const [result, setResult] = useState(null)
  const [queued, setQueued] = useState(false)

  useEffect(() => {
    let active = true
    const reader = new Html5Qrcode('student-qr-reader')
    scanner.current = reader
    reader.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 240, height: 240 } }, async (text) => {
      if (handling.current) return
      handling.current = true
      try { await reader.stop() } catch { /* camera may already be stopped */ }
      const match = /^gateflow:(.+)$/i.exec(text.trim())
      if (!match) { setResult('INVALID_QR'); return }
      const token = match[1].trim()
      const eventId = new URLSearchParams(window.location.search).get('eventId') || mockStore.tickets.find((ticket) => ticket.code === token || ticket.id === token)?.eventId
      if (!eventId) { setResult('INVALID_QR'); return }
      const entry = { eventId, token, scannedAt: new Date().toISOString(), id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}` }
      if (!navigator.onLine && !USE_MOCK_SERVICES) {
        await queueCheckin(entry)
        if (active) setQueued(true)
        return
      }
      try {
        const response = USE_MOCK_SERVICES
          ? await mockCheckIn(eventId, token)
          : await apiFetch('/checkin', { method: 'POST', timeoutMs: 3000, body: { eventId, token, scannedAt: entry.scannedAt } })
        if (active) setResult(outcomes[response?.result] ? response.result : 'INVALID_QR')
      } catch {
        await queueCheckin(entry)
        if (active) setQueued(true)
      }
    }, () => {}).catch((error) => {
      if (!active) return
      const denied = error?.name === 'NotAllowedError' || /permission|denied/i.test(error?.message || '')
      setCameraError(denied ? 'Camera permission was denied. Allow camera access in your browser settings, then reload this page.' : 'Could not open the camera. Check that your device has a camera and try again.')
    })
    return () => { active = false; if (reader.isScanning) reader.stop().catch(() => {}); reader.clear().catch(() => {}) }
  }, [])

  if (result) {
    const outcome = outcomes[result]
    const Icon = outcome.icon
    return <main className={`scan-result scan-result--${outcome.tone}`}><div className="scan-result__content"><span className="scan-result__icon"><Icon size={58} strokeWidth={1.8}/></span><h1>{outcome.title}</h1><p>{outcome.message}</p><Link className="gf-button gf-button--primary gf-button--large" to="/student">Back to events</Link></div></main>
  }

  if (queued) return <main className="scan-result scan-result--info"><div className="scan-result__content"><span className="scan-result__icon"><Clock3 size={58}/></span><h1>Queued</h1><p>Your check-in is saved on this device and will sync when you’re back online.</p><Link className="gf-button gf-button--primary gf-button--large" to="/student">Back to events</Link></div></main>

  return <main className="scan-fullscreen"><header className="scan-fullscreen__header"><Link className="back-link" to="/student"><ArrowLeft size={17}/> Back to events</Link><span>GATE-FLOW CHECK-IN</span></header><section className="scan-fullscreen__body"><h1>Scan your ticket</h1><p>Hold your event QR code inside the frame.</p><div className="scan-camera-frame"><div id="student-qr-reader"/><span className="scan-frame-corner scan-frame-corner--tl"/><span className="scan-frame-corner scan-frame-corner--tr"/><span className="scan-frame-corner scan-frame-corner--bl"/><span className="scan-frame-corner scan-frame-corner--br"/></div>{cameraError && <div className="scan-camera-error" role="alert"><AlertTriangle size={18}/><span>{cameraError}</span></div>}</section></main>
}

async function mockCheckIn(eventId, token) {
  const ticket = mockStore.tickets.find((item) => item.code === token || item.id === token)
  if (!ticket || ticket.eventId !== eventId) return { result: 'NO_TICKET' }
  const outcome = await markAttendance(token, eventId)
  if (outcome.success) return { result: 'CHECKED_IN' }
  if (outcome.reason === 'already_checked_in') return { result: 'ALREADY_CHECKED_IN' }
  return { result: 'NO_TICKET' }
}
