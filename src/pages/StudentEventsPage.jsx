import { ArrowUpRight, CalendarDays, Clock3, MapPin, Search, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import Card from '../components/Card.jsx'
import Input from '../components/Input.jsx'
import PageHeading from '../components/PageHeading.jsx'

const events = [
  { id: 'fall-orientation', day: '14', month: 'DEC', weekday: 'Tomorrow', name: 'Fall Orientation', category: 'Campus life', time: '10:00 AM – 2:00 PM', venue: 'North Campus · Main Hall', attendees: '184 attending', color: 'lilac', featured: true },
  { id: 'design-summit', day: '18', month: 'DEC', weekday: 'Friday', name: 'Design & Innovation Summit', category: 'Talks & workshops', time: '9:30 AM – 4:00 PM', venue: 'Innovation Center', attendees: '96 attending', color: 'peach' },
  { id: 'alumni-networking', day: '24', month: 'DEC', weekday: 'Thursday', name: 'Alumni Networking Night', category: 'Community', time: '6:00 PM – 9:00 PM', venue: 'University Commons', attendees: '72 attending', color: 'mint' },
]

export default function StudentEventsPage() {
  return (
    <>
      <PageHeading eyebrow="YOUR CAMPUS CALENDAR" title="Find your next thing" description="Discover what’s happening and keep your event tickets close." actions={<div className="search-input"><Search size={17} /><Input aria-label="Search events" placeholder="Search events" /></div>} />
      <div className="student-welcome-strip"><span className="welcome-sparkle"><Sparkles size={18} /></span><div><strong>Good to see you, Jamie</strong><span>You have 2 upcoming events this week.</span></div><Badge variant="primary">2 upcoming</Badge></div>
      <section className="content-section student-event-section"><div className="section-heading"><div><h2>Upcoming events</h2><p>Pick an event to see the details and check in.</p></div><span className="results-count">3 events</span></div>
        <div className="student-event-grid">{events.map((event) => <StudentEventCard key={event.id} event={event} />)}</div>
      </section>
      <div className="student-note"><span><CalendarDays size={17} /></span><p>Have a ticket QR code? <Link to="/student/scan">Scan it here</Link> to check in.</p></div>
    </>
  )
}

function StudentEventCard({ event }) {
  return <Link className="student-event-link" to={`/student/events/${event.id}`}>
    <Card className="student-event-card" interactive>
      <div className={`student-event-art student-event-art--${event.color}`}><span className="event-category">{event.category}</span>{event.featured && <span className="featured-pill"><Sparkles size={12} /> Featured</span>}<div className="event-art-shape event-art-shape--one"/><div className="event-art-shape event-art-shape--two"/><div className="event-art-title">{event.featured ? 'WELCOME\nTO CAMPUS' : event.name.split(' ').slice(0, 2).join('\n').toUpperCase()}</div></div>
      <div className="student-event-info"><div className="event-date-block"><strong>{event.day}</strong><span>{event.month}</span></div><div className="student-event-copy"><span className="event-weekday">{event.weekday}</span><h3>{event.name}</h3><span><Clock3 size={14} />{event.time}</span><span><MapPin size={14} />{event.venue}</span></div><ArrowUpRight className="student-event-arrow" size={18} /></div>
      <div className="student-event-card__footer"><span>{event.attendees}</span><Badge variant="success">Open</Badge></div>
    </Card>
  </Link>
}
