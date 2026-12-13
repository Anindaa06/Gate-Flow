import { ArrowLeft, CalendarDays, Clock3, MapPin, Ticket } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Badge from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import Card, { CardBody } from '../components/Card.jsx'
import PageHeading from '../components/PageHeading.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import useToast from '../hooks/useToast.js'
import { mockStore } from '../services/mockStore.js'
import { generateTicket } from '../services/ticketsService.js'

export default function StudentEventPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { showToast } = useToast()
  const event = mockStore.events.find((item) => item.id === id)
  const [ticket, setTicket] = useState(() => mockStore.tickets.find((item) => item.eventId === id && mockStore.participants.find((person) => person.id === item.participantId)?.email === user.email) || null)
  const [loading, setLoading] = useState(false)
  useEffect(() => { setTicket(mockStore.tickets.find((item) => item.eventId === id && mockStore.participants.find((person) => person.id === item.participantId)?.email === user.email) || null) }, [id, user.email])
  if (!event) return <><Link className="back-link" to="/student"><ArrowLeft size={16}/> All events</Link><PageHeading title="Event not found" description="This event may have been removed." /></>

  const start = new Date(event.startsAt)
  const end = new Date(event.endsAt)
  const live = start <= new Date() && end >= new Date()
  async function getTicket() {
    setLoading(true)
    try {
      let participant = mockStore.participants.find((person) => person.email === user.email)
      if (!participant) {
        participant = { id: user.email, eventId: id, name: user.name, email: user.email, status: 'registered' }
        mockStore.participants.push(participant)
      } else if (participant.eventId !== id) {
        participant = { ...participant, id: `${participant.id}-${id}`, eventId: id }
        mockStore.participants.push(participant)
      }
      setTicket(await generateTicket(participant.id, id))
    } catch (error) { showToast({ title: 'Could not get ticket', message: error.message, variant: 'error' }) }
    finally { setLoading(false) }
  }

  return <>
    <Link className="back-link" to="/student"><ArrowLeft size={16}/> All events</Link>
    <div className="student-detail-hero"><div className="student-detail-hero__content"><Badge variant={live ? 'success' : 'primary'}>{live ? 'Live now' : 'Event details'}</Badge><p className="page-eyebrow">CAMPUS EVENT</p><h1>{event.name}</h1><p>{event.description}</p></div><div className="student-detail-graphic"><div className="graphic-orbit graphic-orbit--outer"/><div className="graphic-orbit graphic-orbit--inner"/><div className="graphic-center"><Ticket size={38}/></div><span className="graphic-caption">YOUR CAMPUS EVENT</span></div></div>
    <div className="student-detail-grid"><div className="student-detail-main"><PageHeading title="Event details" description="Everything you need to plan your visit."/><div className="detail-facts"><Fact icon={CalendarDays} label="Date" value={new Intl.DateTimeFormat(undefined, { dateStyle: 'full' }).format(start)}/><Fact icon={Clock3} label="Time" value={`${new Intl.DateTimeFormat(undefined, { timeStyle: 'short' }).format(start)} – ${new Intl.DateTimeFormat(undefined, { timeStyle: 'short' }).format(end)}`}/><Fact icon={MapPin} label="Venue" value={event.location}/></div><Card className="event-about-card"><CardBody><h2>About this event</h2><p>{event.description}</p></CardBody></Card></div>
      <aside className="checkin-side"><Card className="ticket-card"><CardBody><span className="ticket-check"><Ticket size={17}/></span><h2>{ticket ? 'Your ticket' : 'Join this event'}</h2><p>{ticket ? 'Your ticket is ready. Keep it close for event entry.' : 'Get your ticket to attend this event.'}</p>{ticket && <div className="ticket-reference"><span>TICKET STATUS</span><Badge variant={ticket.status === 'valid' ? 'success' : 'neutral'}>{ticket.status === 'valid' ? 'VALID' : 'USED'}</Badge><strong>{ticket.code}</strong></div>}<Button fullWidth loading={loading} disabled={Boolean(ticket)} onClick={getTicket}>{ticket ? 'Ticket ready' : 'Get my ticket'}</Button></CardBody></Card></aside>
    </div>
  </>
}

function Fact({ icon: Icon, label, value }) { return <div className="detail-fact"><span className="detail-fact__icon"><Icon size={18}/></span><div><span>{label}</span><strong>{value}</strong></div></div> }
