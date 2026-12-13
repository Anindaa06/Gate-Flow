import { useEffect, useState } from 'react'
import { ArrowLeft, CalendarDays, Check, Clock3, MapPin, QrCode, Share2, Users } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import Card, { CardBody } from '../components/Card.jsx'
import EmptyState from '../components/EmptyState.jsx'
import PageHeading from '../components/PageHeading.jsx'
import Spinner from '../components/Spinner.jsx'
import { getEvent } from '../services/eventsService.js'

function getStatus(event, now = Date.now()) {
  const start = new Date(event.startTime).getTime()
  const end = new Date(event.endTime).getTime()
  if (!Number.isFinite(start) || !Number.isFinite(end) || now < start) return 'upcoming'
  return now <= end ? 'live' : 'ended'
}

function formatDate(value, options) {
  const date = new Date(value)
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat(undefined, options).format(date) : 'Not set'
}

export default function StudentEventPage() {
  const { id } = useParams()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    getEvent(id)
      .then((result) => { if (active) setEvent(result) })
      .catch((loadError) => { if (active) setError(loadError.message || 'This event could not be loaded.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  if (loading) return <div className="faculty-event-loading"><Spinner label="Loading event" /><span>Loading event details…</span></div>
  if (error || !event) return <Card><EmptyState title="Event unavailable" description={error || 'This event could not be found.'} action={<Link className="gf-button gf-button--secondary" to="/student"><ArrowLeft size={16} /> All events</Link>} /></Card>

  const status = getStatus(event)
  const statusLabel = status === 'live' ? 'Live now' : status === 'ended' ? 'Event ended' : 'Upcoming'
  const statusVariant = status === 'live' ? 'success' : status === 'ended' ? 'neutral' : 'primary'
  const checkInMessage = status === 'live' ? 'Check-in is open now.' : status === 'ended' ? 'Check-in has closed for this event.' : 'Check-in opens when the event begins.'
  const timeRange = `${formatDate(event.startTime, { hour: 'numeric', minute: '2-digit' })} – ${formatDate(event.endTime, { hour: 'numeric', minute: '2-digit' })}`

  return (
    <>
      <Link className="back-link" to="/student"><ArrowLeft size={16} /> All events</Link>
      <div className="student-detail-hero"><div className="student-detail-hero__content"><Badge variant={statusVariant}>{statusLabel}</Badge><p className="page-eyebrow">CAMPUS EVENT</p><h1>{event.title}</h1><p>{event.description}</p></div><div className="student-detail-graphic"><div className="graphic-orbit graphic-orbit--outer" /><div className="graphic-orbit graphic-orbit--inner" /><div className="graphic-center"><SparklesIcon /></div><span className="graphic-caption">YOUR CAMPUS, IN MOTION</span></div></div>
      <div className="student-detail-grid">
        <div className="student-detail-main"><PageHeading title="Event details" description="Everything you need to plan your visit." />
          <div className="detail-facts"><Fact icon={CalendarDays} label="Date" value={formatDate(event.startTime, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} supporting={statusLabel} /><Fact icon={Clock3} label="Time" value={timeRange} supporting="Local event time" /><Fact icon={MapPin} label="Location" value={event.venue} supporting="Check venue signs on arrival" /><Fact icon={Users} label="Checked in" value={String(event.checkedInCount ?? 0)} supporting="Current event headcount" /></div>
          <Card className="event-about-card"><CardBody><h2>About this event</h2><p>{event.description}</p><p>{checkInMessage}</p></CardBody></Card>
        </div>
        <aside className="checkin-side"><Card className="ticket-card"><CardBody><span className="ticket-check"><Check size={17} /></span><h2>Event check-in</h2><p>{checkInMessage} Follow the event team’s instructions when you arrive.</p><div className="ticket-qr-placeholder"><QrCode size={88} strokeWidth={1.35} /><span>GATE-FLOW CHECK-IN</span></div><div className="ticket-reference"><span>LIVE HEADCOUNT</span><strong>{event.checkedInCount ?? 0} checked in</strong></div><Link className="gf-button gf-button--primary gf-button--full ticket-share" to="/student/scan"><QrCode size={17} /> Open scan preview</Link><button type="button" className="share-button"><Share2 size={16} /> Event details</button></CardBody></Card><p className="ticket-help">Scanning is simulated in this demo preview.</p></aside>
      </div>
    </>
  )
}

function Fact({ icon: Icon, label, value, supporting }) { return <div className="detail-fact"><span className="detail-fact__icon"><Icon size={18} /></span><div><span>{label}</span><strong>{value}</strong><small>{supporting}</small></div></div> }
function SparklesIcon() { return <span className="graphic-sparkle"><span>✦</span><span>✧</span><span>✦</span></span> }
