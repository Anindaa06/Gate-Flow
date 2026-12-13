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
}
