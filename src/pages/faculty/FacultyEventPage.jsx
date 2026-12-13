import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, CalendarDays, Clock3, Expand, MapPin, QrCode, RefreshCw, UsersRound } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import Card, { CardBody } from '../../components/Card.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import PageHeading from '../../components/PageHeading.jsx'
import Spinner from '../../components/Spinner.jsx'
import { getAttendance } from '../../services/attendanceService.js'
import { getEvent, getEventQr } from '../../services/eventsService.js'

const tabs = [
  { id: 'overview', label: 'Overview', icon: CalendarDays },
  { id: 'qr', label: 'QR', icon: QrCode },
  { id: 'attendance', label: 'Attendance', icon: UsersRound },
]

function getEventStatus(event, now) {
  const start = new Date(event.startTime).getTime()
  const end = new Date(event.endTime).getTime()
  if (!Number.isFinite(start) || !Number.isFinite(end) || now < start) return 'upcoming'
  return now <= end ? 'live' : 'ended'
}

function formatDate(value, options = {}) {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return 'Not set'
  return new Intl.DateTimeFormat(undefined, options).format(date)
}

function getWindowMessage(status, event) {
  if (status === 'upcoming') return `QR check-in opens when the event starts at ${formatDate(event.startTime, { hour: 'numeric', minute: '2-digit' })}.`
  if (status === 'ended') return 'This event has ended. Its check-in QR is no longer available.'
  return 'A check-in QR is not available for this event.'
}

export default function FacultyEventPage() {
  const { id } = useParams()
  const [event, setEvent] = useState(null)
  const [eventLoading, setEventLoading] = useState(true)
  const [eventError, setEventError] = useState('')
  const [activeTab, setActiveTab] = useState('overview')
  const [now, setNow] = useState(Date.now())
  const [attendance, setAttendance] = useState(null)
  const [attendanceLoading, setAttendanceLoading] = useState(false)
  const [attendanceError, setAttendanceError] = useState('')
  const [attendanceRetryKey, setAttendanceRetryKey] = useState(0)
  const [qrRefreshKey, setQrRefreshKey] = useState(0)
  const [qrData, setQrData] = useState(null)
  const [qrLoading, setQrLoading] = useState(false)
  const [qrError, setQrError] = useState('')
  const [isProjector, setIsProjector] = useState(false)
  const [projectorError, setProjectorError] = useState('')
  const projectorRef = useRef(null)

  useEffect(() => {
    const clock = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(clock)
  }, [])

  useEffect(() => {
    let active = true
    setEvent(null)
    setEventError('')
    setEventLoading(true)
    getEvent(id)
      .then((result) => { if (active) setEvent(result) })
      .catch((error) => { if (active) setEventError(error.message || 'This event could not be loaded.') })
      .finally(() => { if (active) setEventLoading(false) })
    return () => { active = false }
  }, [id])

  const eventStatus = event ? getEventStatus(event, now) : 'upcoming'

  useEffect(() => {
    if (activeTab !== 'attendance' || !event) return undefined
    let active = true
    setAttendance(null)
    setAttendanceError('')
    setAttendanceLoading(true)
    getAttendance(id)
      .then((result) => { if (active) setAttendance(result) })
      .catch((error) => { if (active) setAttendanceError(error.message || 'Attendance could not be loaded.') })
      .finally(() => { if (active) setAttendanceLoading(false) })
    return () => { active = false }
  }, [activeTab, attendanceRetryKey, event, id])

  useEffect(() => {
    if (activeTab !== 'qr' || !event || eventStatus !== 'live') {
      setQrData(null)
      setQrLoading(false)
      setQrError('')
      return undefined
    }

    let active = true
    let requestInFlight = false
    setQrData(null)
    setQrError('')
    setQrLoading(true)

    async function refreshQr() {
      if (requestInFlight) return
      requestInFlight = true
      try {
        const result = await getEventQr(id)
        if (!result?.token || !Number.isFinite(new Date(result.expiresAt).getTime())) {
          throw new Error('The QR service returned an invalid token.')
        }
        if (active) {
          setQrData(result)
          setQrError('')
        }
      } catch (error) {
        if (active) {
          setQrData(null)
          setQrError(error.message || 'A QR code could not be generated. Try again.')
        }
      } finally {
        requestInFlight = false
        if (active) setQrLoading(false)
      }
    }

    void refreshQr()
    const renewal = window.setInterval(refreshQr, 25_000)
    return () => {
      active = false
      window.clearInterval(renewal)
    }
  }, [activeTab, event, eventStatus, id, qrRefreshKey])

  useEffect(() => {
    function handleFullscreenChange() {
      setIsProjector(document.fullscreenElement === projectorRef.current)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const toggleProjector = useCallback(async () => {
    setProjectorError('')
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (projectorRef.current?.requestFullscreen) await projectorRef.current.requestFullscreen()
      else setProjectorError('Fullscreen mode is not supported by this browser.')
    } catch {
      setProjectorError('Fullscreen mode could not be started. Try your browser’s fullscreen shortcut.')
    }
  }, [])

  const secondsRemaining = qrData ? Math.max(0, Math.ceil((new Date(qrData.expiresAt).getTime() - now) / 1000)) : 0

  if (eventLoading) return <div className="faculty-event-loading"><Spinner label="Loading event" /><span>Loading event…</span></div>
  if (eventError || !event) return <Card><EmptyState title="Event unavailable" description={eventError || 'This event could not be found.'} action={<Link className="gf-button gf-button--secondary" to="/faculty"><ArrowLeft size={16} /> Back to events</Link>} /></Card>

  const eventDate = formatDate(event.startTime, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
  const eventTime = `${formatDate(event.startTime, { hour: 'numeric', minute: '2-digit' })} – ${formatDate(event.endTime, { hour: 'numeric', minute: '2-digit' })}`
  const badge = eventStatus === 'live' ? { label: 'Live now', variant: 'success' } : eventStatus === 'ended' ? { label: 'Ended', variant: 'neutral' } : { label: 'Upcoming', variant: 'primary' }

  return (
    <>
      <Link className="back-link" to="/faculty"><ArrowLeft size={16} /> All events</Link>
      <PageHeading eyebrow="EVENT WORKSPACE" title={event.title} description={`${event.venue} · ${eventDate}`} actions={<Badge variant={badge.variant}>{eventStatus === 'live' && <span className="faculty-live-dot" />} {badge.label}</Badge>} />

      <div className="faculty-detail-tabs" role="tablist" aria-label="Event sections">
        {tabs.map(({ id: tabId, label, icon: Icon }) => <button key={tabId} className={`faculty-detail-tab ${activeTab === tabId ? 'is-active' : ''}`} type="button" role="tab" aria-selected={activeTab === tabId} aria-controls="faculty-event-tabpanel" id={`faculty-tab-button-${tabId}`} onClick={() => setActiveTab(tabId)}><Icon size={17} />{label}</button>)}
      </div>

      <section className="faculty-tab-panel" id="faculty-event-tabpanel" role="tabpanel" aria-labelledby={`faculty-tab-button-${activeTab}`}>
        {activeTab === 'overview' && <OverviewTab event={event} eventDate={eventDate} eventTime={eventTime} eventStatus={eventStatus} />}
        {activeTab === 'qr' && <QrTab
          event={event}
          eventStatus={eventStatus}
          now={now}
          qrData={qrData}
          qrLoading={qrLoading}
          qrError={qrError}
          secondsRemaining={secondsRemaining}
          isProjector={isProjector}
          projectorError={projectorError}
          projectorRef={projectorRef}
          onRefresh={() => setQrRefreshKey((current) => current + 1)}
          onToggleProjector={toggleProjector}
        />}
        {activeTab === 'attendance' && <AttendanceTab attendance={attendance} loading={attendanceLoading} error={attendanceError} onRetry={() => setAttendanceRetryKey((current) => current + 1)} />}
      </section>
    </>
  )
}

function OverviewTab({ event, eventDate, eventTime, eventStatus }) {
  return (
    <div className="faculty-event-overview">
      <Card className="faculty-event-overview-card"><CardBody>
        <div className="faculty-overview-intro"><div><p className="page-eyebrow">EVENT OVERVIEW</p><h2>{event.title}</h2><p>{event.description || 'No event description has been added.'}</p></div><Badge variant={eventStatus === 'live' ? 'success' : eventStatus === 'ended' ? 'neutral' : 'primary'}>{eventStatus}</Badge></div>
        <div className="faculty-overview-facts"><OverviewFact icon={CalendarDays} label="Date" value={eventDate} /><OverviewFact icon={Clock3} label="Time" value={eventTime} /><OverviewFact icon={MapPin} label="Venue" value={event.venue} /></div>
      </CardBody></Card>
      <Card className="faculty-overview-count-card"><CardBody><span className="faculty-count-icon"><UsersRound size={19} /></span><span className="faculty-count-label">Checked in</span><strong>{event.checkedInCount ?? 0}</strong><span className="faculty-count-note">Attendees checked in for this event</span></CardBody></Card>
    </div>
  )
}

function OverviewFact({ icon: Icon, label, value }) {
  return <div className="faculty-overview-fact"><span><Icon size={17} /></span><div><small>{label}</small><strong>{value || 'Not set'}</strong></div></div>
}

function QrTab({ event, eventStatus, now, qrData, qrLoading, qrError, secondsRemaining, isProjector, projectorError, projectorRef, onRefresh, onToggleProjector }) {
  if (eventStatus !== 'live') {
    return <Card><EmptyState icon={QrCode} title={eventStatus === 'ended' ? 'Check-in has closed' : 'QR is not available yet'} description={getWindowMessage(eventStatus, event)} /></Card>
  }

  const circumference = 2 * Math.PI * 32
  const progress = Math.min(1, secondsRemaining / 30)
  const qrValue = qrData ? `gateflow:${qrData.token}` : ''
  const tokenExpired = Boolean(qrData && secondsRemaining === 0)

  return (
    <div className={`faculty-qr-projector ${isProjector ? 'is-projector' : ''}`} ref={projectorRef}>
      <div className="faculty-qr-heading"><div><p className="page-eyebrow">LIVE CHECK-IN</p><h2>Project this QR for guests</h2><p>Each QR refreshes automatically to keep check-in secure.</p></div><div className="faculty-qr-actions"><Button variant="secondary" onClick={onRefresh} disabled={qrLoading}><RefreshCw size={16} /> Refresh now</Button><Button onClick={onToggleProjector}><Expand size={16} /> {isProjector ? 'Exit fullscreen' : 'Fullscreen for projector'}</Button></div></div>
      {projectorError && <p className="faculty-form-error" role="alert">{projectorError}</p>}
      <Card className="faculty-qr-card"><CardBody>
        <div className="faculty-qr-card__event"><Badge variant="success"><span className="faculty-live-dot" /> Live now</Badge><strong>{event.title}</strong><span>{event.venue}</span></div>
        <div className="faculty-qr-display">
          {qrData && secondsRemaining > 0 ? <div className="faculty-qr-code"><QRCodeSVG value={qrValue} size={248} level="H" includeMargin /></div> : (
            <div className="faculty-qr-placeholder" aria-live="polite">{qrLoading || tokenExpired ? <><Spinner label="Refreshing QR code" /><span>{tokenExpired ? 'Refreshing secure QR…' : 'Preparing secure QR…'}</span></> : <><QrCode size={36} /><span>{qrError ? 'QR unavailable' : 'Waiting for a QR'}</span></>}</div>
          )}
          <div className={`qr-countdown ${tokenExpired ? 'qr-countdown--expired' : ''}`} role="timer" aria-label={`QR refreshes in ${secondsRemaining} seconds`}>
            <svg viewBox="0 0 80 80" aria-hidden="true"><circle className="qr-countdown__track" cx="40" cy="40" r="32" /><circle className="qr-countdown__progress" cx="40" cy="40" r="32" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - progress)} transform="rotate(-90 40 40)" /></svg>
            <span><strong>{secondsRemaining}</strong><small>sec</small></span>
          </div>
        </div>
        {qrError && <p className="faculty-qr-error" role="alert">{qrError}</p>}
        <p className="faculty-qr-instruction">Ask guests to scan with their Gate-Flow app. This code renews every 25 seconds.</p>
        <span className="faculty-qr-safe"><span /> Token expires automatically</span>
      </CardBody></Card>
      <p className="faculty-qr-clock">Event window ends at {formatDate(event.endTime, { hour: 'numeric', minute: '2-digit' })} · {Math.max(0, Math.ceil((new Date(event.endTime).getTime() - now) / 60_000))} minutes remaining</p>
    </div>
  )
}

function AttendanceTab({ attendance, loading, error, onRetry }) {
  if (loading) return <div className="faculty-event-loading"><Spinner label="Loading attendance" /><span>Loading attendance…</span></div>
  if (error) return <Card><EmptyState title="Attendance unavailable" description={error} action={<Button variant="secondary" onClick={onRetry}>Try again</Button>} /></Card>
  if (!attendance?.records?.length) return <Card><EmptyState icon={UsersRound} title="No check-ins yet" description="When attendees scan their tickets, their attendance records will appear here." /></Card>

  return (
    <Card className="faculty-attendance-card"><div className="faculty-attendance-heading"><div><h2>Attendance</h2><p>{attendance.count} {attendance.count === 1 ? 'guest has' : 'guests have'} checked in.</p></div><Badge variant="success">{attendance.count} checked in</Badge></div>
      <div className="faculty-attendance-table-wrap"><table className="faculty-attendance-table"><thead><tr><th>PARTICIPANT</th><th>ROLL NUMBER</th><th>CHECK-IN TIME</th></tr></thead><tbody>{attendance.records.map((record) => <tr key={`${record.participantId}-${record.checkInTime}`}><td><strong>{record.name}</strong></td><td>{record.rollNo || '—'}</td><td>{formatDate(record.checkInTime, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</td></tr>)}</tbody></table></div>
    </Card>
  )
}
