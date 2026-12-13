import { ArrowLeft, ArrowUpRight, Download, MapPin, ScanLine, Users } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import Card, { CardBody } from '../components/Card.jsx'
import EmptyState from '../components/EmptyState.jsx'
import PageHeading from '../components/PageHeading.jsx'

export default function FacultyEventPage() {
  const { id } = useParams()
  const name = id === 'fall-orientation' ? 'Fall Orientation' : id.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
  return (
    <>
      <Link className="back-link" to="/faculty"><ArrowLeft size={16} /> All events</Link>
      <PageHeading eyebrow="EVENT OVERVIEW" title={name} description="Live event attendance and check-in activity." actions={<Button variant="secondary"><Download size={16} /> Export list</Button>} />
      <section className="event-detail-banner"><div className="event-detail-banner__copy"><Badge variant="success"><span className="live-dot" /> Live now</Badge><h2>Doors are open</h2><p>Guests can check in using the event QR code.</p><div className="event-meta"><span><MapPin size={15} /> North Campus · Main Hall</span><span>Today, 10:00 AM – 2:00 PM</span></div></div><div className="event-detail-banner__qr"><div className="qr-illustration"><ScanLine size={36} /></div><span>Guest check-in QR</span></div></section>
      <section className="stat-grid event-stat-grid"><MiniStat label="Checked in" value="184" supporting="of 220 registered"/><MiniStat label="Check-in rate" value="84%" supporting="+12% from last event"/><MiniStat label="Waiting to arrive" value="36" supporting="Guests expected"/></section>
      <section className="content-section"><div className="section-heading"><div><h2>Recent check-ins</h2><p>Attendance updates as guests arrive.</p></div><Link className="text-link" to="/student/events/fall-orientation">Guest view <ArrowUpRight size={15} /></Link></div>
        <Card className="checkin-card"><div className="checkin-table-head"><span>GUEST</span><span>CHECK-IN TIME</span><span>STATUS</span></div><EmptyState icon={Users} title="Guest list is ready to connect" description="Connect your event registration source to see attendees and check-in activity here." action={<Button variant="secondary" size="small">Manage guests</Button>} /></Card>
      </section>
    </>
  )
}

function MiniStat({ label, value, supporting }) {
  return <Card className="mini-stat"><CardBody><span>{label}</span><strong>{value}</strong><small>{supporting}</small></CardBody></Card>
}
