import { useCallback, useEffect, useState } from 'react'
import { ArrowRight, CalendarDays, Clock3, MapPin, Plus, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import Badge from '../../components/Badge.jsx'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import EmptyState from '../../components/EmptyState.jsx'
import PageHeading from '../../components/PageHeading.jsx'
import { listEvents } from '../../services/eventsService.js'

const statusStyles = {
  upcoming: { label: 'Upcoming', variant: 'primary' },
  live: { label: 'Live now', variant: 'success' },
  ended: { label: 'Ended', variant: 'neutral' },
}

function getStatus(event, now = Date.now()) {
  const start = new Date(event.startTime).getTime()
  const end = new Date(event.endTime).getTime()
  if (!Number.isFinite(start) || !Number.isFinite(end) || now < start) return 'upcoming'
  return now <= end ? 'live' : 'ended'
}

function formatDate(value) {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return 'Date to be announced'
  return new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(date)
}

function formatTimeRange(startValue, endValue) {
  const start = new Date(startValue)
  const end = new Date(endValue)
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) return 'Time to be announced'
  const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })
  return `${timeFormat.format(start)} – ${timeFormat.format(end)}`
}

export default function FacultyHomePage() {
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadEvents = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setEvents(await listEvents())
    } catch (loadError) {
      setError(loadError.message || 'Events could not be loaded. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadEvents() }, [loadEvents])

  return (
    <>
      <PageHeading
        eyebrow="EVENT OPERATIONS"
        title="Your events"
        description="Create events, keep an eye on check-ins, and stay in control of the day."
        actions={<Link className="gf-button gf-button--primary faculty-create-link" to="/faculty/events/new"><Plus size={17} /> Create event</Link>}
      />

      {loading ? (
        <div className="faculty-event-grid" aria-label="Loading events"><Card className="faculty-event-skeleton" /><Card className="faculty-event-skeleton" /><Card className="faculty-event-skeleton" /></div>
      ) : error ? (
        <Card><EmptyState title="We couldn’t load your events" description={error} action={<Button variant="secondary" onClick={loadEvents}>Try again</Button>} /></Card>
      ) : events.length === 0 ? (
        <Card><EmptyState title="Your event list is clear" description="Create your first event to start welcoming guests and tracking attendance." action={<Link className="gf-button gf-button--primary" to="/faculty/events/new"><Plus size={16} /> Create event</Link>} /></Card>
      ) : (
        <section className="faculty-event-section" aria-label="Events">
          <div className="faculty-event-section__heading"><h2>All events</h2><span>{events.length} {events.length === 1 ? 'event' : 'events'}</span></div>
          <div className="faculty-event-grid">
            {events.map((event) => <FacultyEventCard event={event} key={event.eventId} />)}
          </div>
        </section>
      )}
    </>
  )
}

function FacultyEventCard({ event }) {
  const status = getStatus(event)
  const badge = statusStyles[status]
  const isLive = status === 'live'

  return (
    <Link className="faculty-event-link" to={`/faculty/events/${event.eventId}`}>
      <Card interactive className="faculty-event-card">
        <div className={`faculty-event-card__accent faculty-event-card__accent--${status}`} />
        <div className="faculty-event-card__body">
          <div className="faculty-event-card__topline"><span className={`faculty-event-icon faculty-event-icon--${status}`}><CalendarDays size={18} /></span><Badge variant={badge.variant}>{isLive && <span className="faculty-live-dot" />} {badge.label}</Badge></div>
          <h3>{event.title}</h3>
          <div className="faculty-event-meta"><span><CalendarDays size={15} />{formatDate(event.startTime)}</span><span><Clock3 size={15} />{formatTimeRange(event.startTime, event.endTime)}</span><span><MapPin size={15} />{event.venue || 'Venue to be announced'}</span></div>
          <div className={`faculty-event-checkins ${isLive ? 'faculty-event-checkins--live' : ''}`}><span><UsersRound size={16} />{isLive ? 'Checked in live' : 'Checked in'}</span><strong>{event.checkedInCount ?? 0}</strong></div>
          <span className="faculty-event-card__action">View event <ArrowRight size={15} /></span>
        </div>
      </Card>
    </Link>
  )
}
