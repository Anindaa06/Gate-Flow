import { ArrowLeft, CalendarDays, Check, Clock3, MapPin, QrCode, Share2, Users } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import Card, { CardBody } from '../components/Card.jsx'
import PageHeading from '../components/PageHeading.jsx'

export default function StudentEventPage() {
  const { id } = useParams()
  const name = id === 'fall-orientation' ? 'Fall Orientation' : id.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
  return (
    <>
      <Link className="back-link" to="/student"><ArrowLeft size={16} /> All events</Link>
      <div className="student-detail-hero"><div className="student-detail-hero__content"><Badge variant="success">Registration open</Badge><p className="page-eyebrow">CAMPUS LIFE · FEATURED EVENT</p><h1>{name}</h1><p>Meet your campus community, discover student life, and make your first day one to remember.</p></div><div className="student-detail-graphic"><div className="graphic-orbit graphic-orbit--outer"/><div className="graphic-orbit graphic-orbit--inner"/><div className="graphic-center"><SparklesIcon /></div><span className="graphic-caption">YOUR CAMPUS STARTS HERE</span></div></div>
      <div className="student-detail-grid">
        <div className="student-detail-main"><PageHeading title="Event details" description="Everything you need for a smooth arrival." />
          <div className="detail-facts"><Fact icon={CalendarDays} label="Date" value="Monday, December 14, 2026" supporting="Tomorrow"/><Fact icon={Clock3} label="Time" value="10:00 AM – 2:00 PM" supporting="Doors open at 9:45 AM"/><Fact icon={MapPin} label="Location" value="North Campus · Main Hall" supporting="100 University Avenue"/><Fact icon={Users} label="Attendees" value="184 people going" supporting="Meet your fellow students"/></div>
          <Card className="event-about-card"><CardBody><h2>About this event</h2><p>Start the semester with a warm welcome from the campus community. Explore student clubs, meet faculty and staff, and get everything you need to make the most of your time here.</p><p>Bring your student ID and your event QR ticket for quick entry.</p></CardBody></Card>
        </div>
        <aside className="checkin-side"><Card className="ticket-card"><CardBody><span className="ticket-check"><Check size={17} /></span><h2>You’re on the list</h2><p>Your event ticket is ready. Show your QR code at the welcome desk when you arrive.</p><div className="ticket-qr-placeholder"><QrCode size={88} strokeWidth={1.35} /><span>GATE FLOW TICKET</span></div><div className="ticket-reference"><span>YOUR TICKET</span><strong>GF-24-8A10X</strong></div><Link className="gf-button gf-button--primary gf-button--full ticket-share" to="/student/scan"><QrCode size={17} /> Check in now</Link><button type="button" className="share-button"><Share2 size={16} /> Share event</button></CardBody></Card><p className="ticket-help">Need help? Ask the event organizer at check-in.</p></aside>
      </div>
    </>
  )
}

function Fact({ icon: Icon, label, value, supporting }) { return <div className="detail-fact"><span className="detail-fact__icon"><Icon size={18} /></span><div><span>{label}</span><strong>{value}</strong><small>{supporting}</small></div></div> }
function SparklesIcon() { return <span className="graphic-sparkle"><span>✦</span><span>✧</span><span>✦</span></span> }
