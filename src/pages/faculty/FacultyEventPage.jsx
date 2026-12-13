import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, CalendarDays, Clock3, Download, Expand, MapPin, QrCode, RefreshCw, Search, UsersRound } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import Card, { CardBody } from '../../components/Card.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import PageHeading from '../../components/PageHeading.jsx'
import Spinner from '../../components/Spinner.jsx'
import useToast from '../../hooks/useToast.js'
import { getAttendance } from '../../services/attendanceService.js'
import { exportEventAttendance, getEvent, getEventQr } from '../../services/eventsService.js'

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
  const { toast } = useToast()
  const [event, setEvent] = useState(null)
  const [eventLoading, setEventLoading] = useState(true)
  const [eventError, setEventError] = useState('')
  const [activeTab, setActiveTab] = useState('overview')
  const [now, setNow] = useState(Date.now())
  const [attendance, setAttendance] = useState(null)
  const [attendanceLoading, setAttendanceLoading] = useState(false)
  const [attendanceError, setAttendanceError] = useState('')
  const [attendanceRetryKey, setAttendanceRetryKey] = useState(0)
  const [attendanceSearch, setAttendanceSearch] = useState('')
  const [qrRefreshKey, setQrRefreshKey] = useState(0)
  const [qrData, setQrData] = useState(null)
  const [qrLoading, setQrLoading] = useState(false)
  const [qrError, setQrError] = useState('')
  const [isProjector, setIsProjector] = useState(false)
  const [projectorError, setProjectorError] = useState('')
  const [exportLoading, setExportLoading] = useState(false)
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
    let requestInFlight = false
    let initialLoad = true
    setAttendance(null)
    setAttendanceError('')
    setAttendanceLoading(true)

    async function pollAttendance() {
      if (requestInFlight) return
      requestInFlight = true
      try {
        const result = await getAttendance(id)
        if (active) {
          setAttendance(result)
          setAttendanceError('')
        }
      } catch (error) {
        if (active) setAttendanceError(error.message || 'Attendance could not be loaded.')
      } finally {
        requestInFlight = false
        if (active && initialLoad) {
          initialLoad = false
          setAttendanceLoading(false)
        }
      }
    }

    void pollAttendance()
    const pollingTimer = window.setInterval(pollAttendance, 3000)
    return () => {
      active = false
      window.clearInterval(pollingTimer)
    }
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

  const handleExport = useCallback(async () => {
    setExportLoading(true)
    try {
      const { url } = await exportEventAttendance(id)
      if (!url) throw new Error('The export service did not return a download link.')

      let downloadUrl = url
      let shouldRevoke = url.startsWith('blob:')
      if (!shouldRevoke) {
        const response = await fetch(url)
        if (!response.ok) throw new Error('The CSV download could not be completed.')
        downloadUrl = URL.createObjectURL(await response.blob())
        shouldRevoke = true
      }

      const fileName = `${event?.title || 'event'}-attendance.csv`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = fileName
      link.hidden = true
      document.body.appendChild(link)
      link.click()
      link.remove()
      if (shouldRevoke) window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)
      toast.success('The attendance CSV has been downloaded.', { title: 'Export ready' })
    } catch (error) {
      toast.error(error.message || 'Attendance could not be exported. Please try again.', { title: 'Export failed' })
    } finally {
      setExportLoading(false)
    }
  }, [event?.title, id, toast])

  const secondsRemaining = qrData ? Math.max(0, Math.ceil((new Date(qrData.expiresAt).getTime() - now) / 1000)) : 0

  if (eventLoading) return <div className="faculty-event-loading"><Spinner label="Loading event" /><span>Loading event…</span></div>
  if (eventError || !event) return <Card><EmptyState title="Event unavailable" description={eventError || 'This event could not be found.'} action={<Link className="gf-button gf-button--secondary" to="/faculty"><ArrowLeft size={16} /> Back to events</Link>} /></Card>

  const eventDate = formatDate(event.startTime, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
  const eventTime = `${formatDate(event.startTime, { hour: 'numeric', minute: '2-digit' })} – ${formatDate(event.endTime, { hour: 'numeric', minute: '2-digit' })}`
  const badge = eventStatus === 'live' ? { label: 'Live now', variant: 'success' } : eventStatus === 'ended' ? { label: 'Ended', variant: 'neutral' } : { label: 'Upcoming', variant: 'primary' }

  return (
    <>
      <Link className="back-link" to="/faculty"><ArrowLeft size={16} /> All events</Link>
      <PageHeading eyebrow="EVENT WORKSPACE" title={event.title} description={`${event.venue} · ${eventDate}`} actions={<div className="faculty-event-header-actions"><Badge variant={badge.variant}>{eventStatus === 'live' && <span className="faculty-live-dot" />} {badge.label}</Badge><Button variant="secondary" onClick={handleExport} loading={exportLoading} loadingText="Exporting"><Download size={16} /> Export attendance</Button></div>} />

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
        {activeTab === 'attendance' && <AttendanceTab attendance={attendance} event={event} now={now} search={attendanceSearch} onSearch={setAttendanceSearch} loading={attendanceLoading} error={attendanceError} onRetry={() => setAttendanceRetryKey((current) => current + 1)} />}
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

function AttendanceTab({ attendance, event, now, search, onSearch, loading, error, onRetry }) {
  if (loading) return <div className="faculty-event-loading"><Spinner label="Loading attendance" /><span>Loading live attendance…</span></div>
  if (error && !attendance) return <Card><EmptyState title="Attendance unavailable" description={error} action={<Button variant="secondary" onClick={onRetry}>Try again</Button>} /></Card>

  const records = attendance?.records || []
  const checkedInCount = Number(attendance?.count ?? event.checkedInCount ?? 0)
  const registeredCount = Number(attendance?.registeredCount ?? event.registeredCount ?? 0)
  const attendanceRate = registeredCount > 0 ? Math.min(100, Math.round((checkedInCount / registeredCount) * 100)) : null
  const query = search.trim().toLowerCase()
  const visibleRecords = records.filter((record) => `${record.name} ${record.rollNo || ''}`.toLowerCase().includes(query))

  return (
    <div className="faculty-attendance-view">
      {error && <div className="faculty-attendance-warning" role="status"><span>Live updates paused: {error}</span><Button size="small" variant="secondary" onClick={onRetry}>Retry</Button></div>}
      <div className="faculty-attendance-stats">
        <Card className="faculty-headcount-card"><CardBody><div className="faculty-headcount-card__label"><span>Live headcount</span><Badge variant="success"><span className="attendance-live-pulse" /> Live</Badge></div><strong className="faculty-headcount-value">{checkedInCount}</strong><span className="faculty-headcount-caption">attendees checked in</span></CardBody></Card>
        <Card className="faculty-rate-card"><CardBody><span>Attendance</span><strong>{attendanceRate === null ? '—' : `${attendanceRate}%`}</strong><span>{registeredCount > 0 ? `of ${registeredCount} registered` : 'Registration total unavailable'}</span></CardBody></Card>
      </div>

      <Card className="faculty-timeline-card"><CardBody><div className="faculty-attendance-section-heading"><div><h2>Check-in timeline</h2><p>Cumulative guest check-ins during this event.</p></div><span className="timeline-live-label"><span className="attendance-live-pulse" /> Updating every 3 seconds</span></div><AttendanceTimeline records={records} event={event} now={now} /></CardBody></Card>

      <Card className="faculty-attendance-card"><div className="faculty-attendance-heading"><div><h2>Attendee check-ins</h2><p>{visibleRecords.length} {visibleRecords.length === 1 ? 'record' : 'records'}</p></div><label className="faculty-attendance-search"><Search size={16} /><span className="sr-only">Search by name or roll number</span><input type="search" value={search} onChange={(inputEvent) => onSearch(inputEvent.target.value)} placeholder="Search name or roll no." /></label></div>
        {visibleRecords.length === 0 ? <EmptyState icon={UsersRound} title={query ? 'No matching attendees' : 'No check-ins yet'} description={query ? 'Try another name or roll number.' : 'When attendees scan their tickets, their check-ins will appear here.'} /> : <div className="faculty-attendance-table-wrap"><table className="faculty-attendance-table"><thead><tr><th>NAME</th><th>ROLL NO.</th><th>CHECK-IN TIME</th></tr></thead><tbody>{visibleRecords.map((record) => <tr key={`${record.participantId}-${record.checkInTime}`}><td><strong>{record.name}</strong></td><td>{record.rollNo || '—'}</td><td>{formatDate(record.checkInTime, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</td></tr>)}</tbody></table></div>}
      </Card>
    </div>
  )
}

function AttendanceTimeline({ records, event, now }) {
  if (!records.length) return <EmptyState className="faculty-timeline-empty" title="No timeline data yet" description="Check-ins will appear here as guests arrive." />

  const ordered = [...records].sort((a, b) => new Date(a.checkInTime) - new Date(b.checkInTime))
  const start = new Date(event.startTime).getTime()
  const eventEnd = new Date(event.endTime).getTime()
  const rangeStart = Number.isFinite(start) ? start : new Date(ordered[0].checkInTime).getTime()
  let rangeEnd = Number.isFinite(eventEnd) ? Math.min(eventEnd, now) : new Date(ordered[ordered.length - 1].checkInTime).getTime()
  if (rangeEnd <= rangeStart) rangeEnd = rangeStart + 60_000

  const bounds = { left: 48, right: 744, top: 22, bottom: 174 }
  const maxCount = Math.max(4, Math.ceil(ordered.length / 4) * 4)
  const xFor = (timestamp) => bounds.left + Math.min(1, Math.max(0, (timestamp - rangeStart) / (rangeEnd - rangeStart))) * (bounds.right - bounds.left)
  const yFor = (count) => bounds.bottom - (count / maxCount) * (bounds.bottom - bounds.top)
  const points = [{ x: bounds.left, y: bounds.bottom }, ...ordered.map((record, index) => ({ x: xFor(new Date(record.checkInTime).getTime()), y: yFor(index + 1) }))]
  const linePoints = points.map(({ x, y }) => `${x},${y}`).join(' ')
  const areaPath = `M ${points.map(({ x, y }) => `${x} ${y}`).join(' L ')} L ${bounds.right} ${bounds.bottom} L ${bounds.left} ${bounds.bottom} Z`
  const ticks = [0, Math.ceil(maxCount / 2), maxCount]

  return (
    <div className="faculty-timeline-chart">
      <svg viewBox="0 0 768 220" role="img" aria-label={`Check-in timeline from ${formatDate(new Date(rangeStart).toISOString(), { hour: 'numeric', minute: '2-digit' })} to ${formatDate(new Date(rangeEnd).toISOString(), { hour: 'numeric', minute: '2-digit' })}; ${ordered.length} recorded check-ins`}>
        <defs><linearGradient id="attendance-area-gradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--color-primary-500)" stopOpacity=".2" /><stop offset="100%" stopColor="var(--color-primary-500)" stopOpacity="0" /></linearGradient></defs>
        {ticks.map((tick) => <g key={tick}><line x1={bounds.left} x2={bounds.right} y1={yFor(tick)} y2={yFor(tick)} className="faculty-chart-gridline" /><text x="34" y={yFor(tick) + 4} textAnchor="end" className="faculty-chart-axis-label">{tick}</text></g>)}
        <path d={areaPath} fill="url(#attendance-area-gradient)" />
        <polyline points={linePoints} className="faculty-chart-line" />
        {points.slice(1).map(({ x, y }, index) => <circle key={`${x}-${index}`} cx={x} cy={y} r="3.5" className="faculty-chart-point" />)}
        <text x={bounds.left} y="205" textAnchor="start" className="faculty-chart-axis-label">{formatDate(new Date(rangeStart).toISOString(), { hour: 'numeric', minute: '2-digit' })}</text>
        <text x={bounds.right} y="205" textAnchor="end" className="faculty-chart-axis-label">{formatDate(new Date(rangeEnd).toISOString(), { hour: 'numeric', minute: '2-digit' })}</text>
      </svg>
    </div>
  )
}
