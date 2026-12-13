import { ArrowLeft, CalendarDays, Info, MapPin, Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/Button.jsx'
import Card, { CardBody } from '../components/Card.jsx'
import Input from '../components/Input.jsx'
import PageHeading from '../components/PageHeading.jsx'
import useToast from '../hooks/useToast.js'

export default function NewEventPage() {
  const navigate = useNavigate()
  const { toast } = useToast()

  function handleSubmit(event) {
    event.preventDefault()
    toast.success('Your event draft is ready to review.', { title: 'Event created' })
    navigate('/faculty/events/fall-orientation')
  }

  return (
    <>
      <Link className="back-link" to="/faculty"><ArrowLeft size={16} /> Back to overview</Link>
      <PageHeading eyebrow="EVENT SETUP" title="Create an event" description="Add the essentials. You can update event details any time." />
      <div className="form-layout">
        <Card className="form-card"><CardBody>
          <div className="form-card-heading"><span className="form-step">01</span><div><h2>Event details</h2><p>Tell guests what they’re checking in for.</p></div></div>
          <form className="stack-form" onSubmit={handleSubmit}>
            <Input label="Event name" name="eventName" placeholder="e.g. Fall Orientation" required />
            <div className="form-grid-two">
              <Input label="Date" type="date" name="date" required />
              <Input label="Start time" type="time" name="time" required />
            </div>
            <Input label="Location" name="location" placeholder="Building, room, or venue" required />
            <Input label="Guest capacity" type="number" name="capacity" placeholder="200" min="1" />
            <div className="form-actions"><Link className="cancel-link" to="/faculty">Cancel</Link><Button type="submit"><Plus size={16} /> Create event</Button></div>
          </form>
        </CardBody></Card>
        <Card className="form-aside-card"><CardBody><span className="aside-icon"><Info size={19} /></span><h3>What happens next?</h3><ul className="setup-steps"><li><span><CalendarDays size={15} /></span><div><strong>Your event space is created</strong><p>Event details live in one easy-to-manage place.</p></div></li><li><span><MapPin size={15} /></span><div><strong>Share the check-in link</strong><p>Guests can open their event page and scan in on arrival.</p></div></li></ul></CardBody></Card>
      </div>
    </>
  )
}
