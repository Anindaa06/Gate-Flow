import { useState } from 'react'
import { ArrowLeft, CalendarPlus, Info, MapPin } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card, { CardBody } from '../../components/Card.jsx'
import Input from '../../components/Input.jsx'
import PageHeading from '../../components/PageHeading.jsx'
import useToast from '../../hooks/useToast.js'
import { createEvent } from '../../services/eventsService.js'

function toIsoTime(value) {
  const parsed = new Date(value)
  return Number.isFinite(parsed.getTime()) ? parsed.toISOString() : null
}

export default function CreateEventPage() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    const form = new FormData(event.currentTarget)
    const startTime = toIsoTime(form.get('startTime'))
    const endTime = toIsoTime(form.get('endTime'))

    if (!startTime || !endTime) {
      setFormError('Enter a valid start and end date and time.')
      return
    }
    if (new Date(endTime) <= new Date(startTime)) {
      setFormError('The end time must be after the start time.')
      return
    }

    setLoading(true)
    try {
      await createEvent({
        title: String(form.get('title')).trim(),
        venue: String(form.get('venue')).trim(),
        description: String(form.get('description')).trim(),
        startTime,
        endTime,
      })
      toast.success('Your event is ready to manage.', { title: 'Event created' })
      navigate('/faculty', { replace: true })
    } catch (createError) {
      setFormError(createError.message || 'The event could not be created. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Link className="back-link" to="/faculty"><ArrowLeft size={16} /> Back to events</Link>
      <PageHeading eyebrow="EVENT SETUP" title="Create an event" description="Add the key details. You can manage check-in once your event is created." />
      <div className="faculty-create-layout">
        <Card className="faculty-create-card"><CardBody>
          <div className="faculty-form-intro"><span className="faculty-form-icon"><CalendarPlus size={20} /></span><div><h2>Event details</h2><p>Guests will see these details on their event page.</p></div></div>
          <form className="faculty-event-form" onSubmit={handleSubmit}>
            <Input label="Event title" name="title" placeholder="e.g. Spring Welcome" autoComplete="off" maxLength={100} required />
            <Input label="Venue" name="venue" placeholder="Building, room, or campus location" autoComplete="off" maxLength={120} required />
            <div className="gf-input-field"><label className="gf-input-label" htmlFor="event-description">Description</label><textarea id="event-description" className="gf-input-control faculty-description-field" name="description" placeholder="What should guests know about this event?" rows="4" maxLength="1000" required /></div>
            <div className="faculty-time-grid"><Input label="Start date and time" name="startTime" type="datetime-local" required /><Input label="End date and time" name="endTime" type="datetime-local" required /></div>
            {formError && <p className="faculty-form-error" role="alert">{formError}</p>}
            <div className="faculty-form-actions"><Link className="faculty-cancel-link" to="/faculty">Cancel</Link><Button type="submit" loading={loading} loadingText="Creating event">Create event</Button></div>
          </form>
        </CardBody></Card>

        <Card className="faculty-create-aside"><CardBody>
          <span className="faculty-aside-icon"><Info size={19} /></span>
          <h2>Ready for check-in</h2>
          <p>Once created, your event will appear in the faculty workspace with attendance tracking ready to go.</p>
          <div className="faculty-aside-note"><MapPin size={16} /><span>Add a clear venue so guests know where to go.</span></div>
        </CardBody></Card>
      </div>
    </>
  )
}
