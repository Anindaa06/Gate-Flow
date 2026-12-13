<<<<<<< HEAD
import { ArrowUpRight, Clock3, MapPin, CalendarDays } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import Card from '../components/Card.jsx'
import PageHeading from '../components/PageHeading.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { mockStore } from '../services/mockStore.js'

const events = [
  { eventId: 'evt-design-summit', title: 'Design & Innovation Summit', venue: 'Innovation Center', description: 'A day of student talks, hands-on sessions, and new ideas.', startTime: '2027-02-06T08:30:00.000Z', endTime: '2027-02-06T15:00:00.000Z', checkedInCount: 0 },
  { eventId: 'evt-community-night', title: 'Campus Community Night', venue: 'University Commons', description: 'Food, music, and a chance to connect with campus groups.', startTime: '2027-02-12T17:00:00.000Z', endTime: '2027-02-12T20:30:00.000Z', checkedInCount: 0 },
  ...mockStore.events.filter((event) => event.status === 'upcoming').map((event) => ({ eventId: event.id, title: event.name, venue: event.location, description: event.description, startTime: event.startsAt, endTime: event.endsAt, checkedInCount: event.checkedInCount })),
]
const uniqueEvents = [...new Map(events.map((event) => [event.eventId, event])).values()]
const formatDate = (time) => new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(time))
const formatTime = (time) => new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(time))

export default function StudentEventsPage() {
  const [loading, setLoading] = useState(true)
  useEffect(() => { const timer = window.setTimeout(() => setLoading(false), 250); return () => window.clearTimeout(timer) }, [])
  if (loading) return <><PageHeading eyebrow="YOUR CAMPUS CALENDAR" title="Find your next thing" description="Discover what’s happening and keep your event tickets close."/><div className="student-event-grid" aria-label="Loading events" aria-busy="true">{[1, 2, 3].map((item) => <div className="student-skeleton-card" key={item}><span/><div><i/><i/><i/></div></div>)}</div></>
  const now = Date.now()
  const live = uniqueEvents.filter((event) => new Date(event.startTime).getTime() <= now && new Date(event.endTime).getTime() >= now)
  const upcoming = uniqueEvents.filter((event) => new Date(event.startTime).getTime() > now)
  return <>
    <PageHeading eyebrow="YOUR CAMPUS CALENDAR" title="Find your next thing" description="Discover what’s happening and keep your event tickets close." />
    {live.length > 0 && <EventSection title="Live now" events={live} live />}
    <EventSection title="Upcoming events" events={upcoming} />
  </>
}

function EventSection({ title, events, live = false }) {
  return <section className="content-section student-event-section"><div className="section-heading"><div><h2>{title}</h2><p>{live ? 'These events are happening now.' : 'Pick an event to see the details and get your ticket.'}</p></div><span className="results-count">{events.length} events</span></div>
    <div className="student-event-grid">{events.map((event) => <Link className="student-event-link" to={`/student/events/${event.eventId}`} key={event.eventId}><Card className="student-event-card" interactive><div className="student-event-art student-event-art--lilac"><span className="event-category">Campus event</span><div className="event-art-shape event-art-shape--one"/><div className="event-art-shape event-art-shape--two"/><div className="event-art-title">{event.title.toUpperCase()}</div></div><div className="student-event-info"><div className="event-date-block"><strong>{new Date(event.startTime).getDate()}</strong><span>{new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date(event.startTime)).toUpperCase()}</span></div><div className="student-event-copy"><span className="event-weekday">{formatDate(event.startTime)}</span><h3>{event.title}</h3><span><Clock3 size={14}/>{formatTime(event.startTime)} – {formatTime(event.endTime)}</span><span><MapPin size={14}/>{event.venue}</span></div><ArrowUpRight className="student-event-arrow" size={18}/></div><div className="student-event-card__footer"><span>{event.checkedInCount} checked in</span><Badge variant={live ? 'success' : 'primary'}>{live ? 'Live' : 'Upcoming'}</Badge></div></Card></Link>)}</div>
    {!events.length && <Card><EmptyState icon={CalendarDays} title={`No ${live ? 'live' : 'upcoming'} events`} description={live ? 'Check back later to see what’s happening on campus.' : 'New campus events will show up here when they’re announced.'}/></Card>}
  </section>
=======
import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, CalendarDays, Clock3, MapPin, Search, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import Card from '../components/Card.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Input from '../components/Input.jsx'
import PageHeading from '../components/PageHeading.jsx'
import Spinner from '../components/Spinner.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { listEvents } from '../services/eventsService.js'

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

function formatTimeRange(startValue, endValue) {
  const start = new Date(startValue)
  const end = new Date(endValue)
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) return 'Time to be announced'
  const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })
  return `${timeFormat.format(start)} – ${timeFormat.format(end)}`
}

export default function StudentEventsPage() {
  const { user } = useAuth()
  const [events, setEvents] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    listEvents()
      .then((result) => { if (active) setEvents(result) })
      .catch((loadError) => { if (active) setError(loadError.message || 'Events could not be loaded.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const visibleEvents = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return events
    return events.filter((event) => `${event.title} ${event.venue} ${event.description}`.toLowerCase().includes(query))
  }, [events, search])
  const upcomingCount = events.filter((event) => getStatus(event) === 'upcoming').length

  return (
    <>
      <PageHeading
        eyebrow="YOUR CAMPUS CALENDAR"
        title="Find your next thing"
        description="Discover what’s happening and keep your event details close."
        actions={<div className="search-input"><Search size={17} /><Input aria-label="Search events" placeholder="Search events" value={search} onChange={(event) => setSearch(event.target.value)} /></div>}
      />
      <div className="student-welcome-strip">
        <span className="welcome-sparkle"><Sparkles size={18} /></span>
        <div><strong>Good to see you, {user.name}</strong><span>{upcomingCount ? `You have ${upcomingCount} upcoming ${upcomingCount === 1 ? 'event' : 'events'}.` : 'Explore the latest campus events.'}</span></div>
        <Badge variant="primary">{upcomingCount} upcoming</Badge>
      </div>
      <section className="content-section student-event-section">
        <div className="section-heading"><div><h2>Campus events</h2><p>Upcoming, live, and recent events from your campus.</p></div><span className="results-count">{visibleEvents.length} {visibleEvents.length === 1 ? 'event' : 'events'}</span></div>
        {loading ? (
          <div className="faculty-event-loading"><Spinner label="Loading events" /><span>Loading campus events…</span></div>
        ) : error ? (
          <Card><EmptyState title="Events unavailable" description={error} /></Card>
        ) : visibleEvents.length === 0 ? (
          <Card><EmptyState title={search ? 'No matching events' : 'No events yet'} description={search ? 'Try another title or venue.' : 'Check back soon for campus events.'} /></Card>
        ) : (
          <div className="student-event-grid">{visibleEvents.map((event) => <StudentEventCard key={event.eventId} event={event} />)}</div>
        )}
      </section>
      <div className="student-note"><span><CalendarDays size={17} /></span><p>At an event now? <Link to="/student/scan">Open the check-in preview</Link>.</p></div>
    </>
  )
}

function StudentEventCard({ event }) {
  const status = getStatus(event)
  const badge = statusStyles[status]
  const start = new Date(event.startTime)
  const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'long' }).format(start)
  const day = new Intl.DateTimeFormat(undefined, { day: '2-digit' }).format(start)
  const month = new Intl.DateTimeFormat(undefined, { month: 'short' }).format(start).toUpperCase()
  const date = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(start)
  const color = status === 'live' ? 'mint' : status === 'ended' ? 'peach' : 'lilac'
  const titleArt = event.title.split(' ').slice(0, 3).join('\n').toUpperCase()

  return <Link className="student-event-link" to={`/student/events/${event.eventId}`}>
    <Card className="student-event-card" interactive>
      <div className={`student-event-art student-event-art--${color}`}><span className="event-category">{badge.label}</span>{status === 'live' && <span className="featured-pill"><Sparkles size={12} /> Happening now</span>}<div className="event-art-shape event-art-shape--one" /><div className="event-art-shape event-art-shape--two" /><div className="event-art-title">{titleArt}</div></div>
      <div className="student-event-info"><div className="event-date-block"><strong>{day}</strong><span>{month}</span></div><div className="student-event-copy"><span className="event-weekday">{date} · {weekday}</span><h3>{event.title}</h3><span><Clock3 size={14} />{formatTimeRange(event.startTime, event.endTime)}</span><span><MapPin size={14} />{event.venue}</span></div><ArrowUpRight className="student-event-arrow" size={18} /></div>
      <div className="student-event-card__footer"><span>{event.checkedInCount ?? 0} checked in</span><Badge variant={badge.variant}>{badge.label}</Badge></div>
    </Card>
  </Link>
>>>>>>> faculty-side
}
