import { ArrowUpRight, CalendarDays, CircleCheck, Plus, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import Card, { CardBody } from '../components/Card.jsx'
import PageHeading from '../components/PageHeading.jsx'

const events = [
  { id: 'fall-orientation', name: 'Fall Orientation', date: 'Tomorrow, 10:00 AM', attendance: '184 / 220', status: 'Upcoming', variant: 'primary', tone: 'lavender', icon: 'FO' },
  { id: 'design-summit', name: 'Design & Innovation Summit', date: 'Dec 18, 9:30 AM', attendance: '96 / 160', status: 'Upcoming', variant: 'primary', tone: 'blue', icon: 'DI' },
  { id: 'alumni-networking', name: 'Alumni Networking Night', date: 'Dec 24, 6:00 PM', attendance: '72 / 120', status: 'Upcoming', variant: 'neutral', tone: 'peach', icon: 'AN' },
]

export default function FacultyDashboardPage() {
  return (
    <>
      <PageHeading eyebrow="EVENT OPERATIONS" title="Good morning, Alex" description="Here's what's happening across your events today." actions={<Link className="gf-button gf-button--primary action-link" to="/faculty/events/new"><Plus size={17} /> Create event</Link>} />
      <section className="stat-grid" aria-label="Event summary">
        <StatCard label="Total events" value="12" change="3 upcoming this week" icon={CalendarDays} tone="indigo" />
        <StatCard label="Checked in today" value="184" change="+24 since 9:00 AM" icon={CircleCheck} tone="green" />
        <StatCard label="Registered guests" value="1,248" change="Across all events" icon={Users} tone="blue" />
      </section>

      <section className="content-section">
        <div className="section-heading"><div><h2>Recent events</h2><p>Keep track of your latest check-in activity.</p></div><Link className="text-link" to="/faculty/events/fall-orientation">View all events <ArrowUpRight size={15} /></Link></div>
        <Card className="event-list-card">
          <div className="event-list">
            {events.map((event) => <Link className="event-row" to={`/faculty/events/${event.id}`} key={event.id}>
              <div className={`event-avatar event-avatar--${event.tone}`}>{event.icon}</div>
              <div className="event-row__main"><strong>{event.name}</strong><span><CalendarDays size={14} />{event.date}</span></div>
              <div className="event-row__attendance"><strong>{event.attendance}</strong><span>checked in</span></div>
              <Badge variant={event.variant}>{event.status}</Badge>
              <ArrowUpRight className="event-row__arrow" size={17} />
            </Link>)}
          </div>
        </Card>
      </section>
      <section className="dashboard-tip"><span className="dashboard-tip__icon"><CircleCheck size={18} /></span><div><strong>Your next event is ready</strong><p>Your check-in station is configured and ready for attendees.</p></div><Link to="/faculty/events/fall-orientation">Open event <ArrowUpRight size={15} /></Link></section>
    </>
  )
}

function StatCard({ label, value, change, icon: Icon, tone }) {
  return <Card className="stat-card"><CardBody><div className="stat-card__top"><span>{label}</span><span className={`stat-icon stat-icon--${tone}`}><Icon size={18} /></span></div><strong className="stat-card__value">{value}</strong><span className="stat-card__change">{change}</span></CardBody></Card>
}
