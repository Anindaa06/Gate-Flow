import { demoEvents, demoStudents } from '../mock/demoData.js'

const demoEventRecords = demoEvents.map((event) => ({
  id: event.id,
  name: event.title,
  description: event.description,
  category: event.category,
  location: event.venue,
  startsAt: event.startTime,
  endsAt: event.endTime,
  capacity: event.capacity,
  registeredCount: event.registeredCount,
  checkedInCount: event.checkedInCount,
  status: 'upcoming',
}))

const participants = demoEvents.flatMap((event) => demoStudents.map((student, index) => ({
  id: `participant-${event.id}-${student.id}`,
  eventId: event.id,
  name: student.name,
  email: student.email,
  rollNumber: student.rollNumber,
  registeredAt: new Date(new Date(event.startTime).getTime() - (index + 1) * 60 * 60 * 1000).toISOString(),
  status: index < event.checkedInCount ? 'checked_in' : 'registered',
})))

const tickets = participants.map((participant) => {
  const event = demoEvents.find((item) => item.id === participant.eventId)
  const participantIndex = Number(participant.id.slice(-2)) - 1
  const checkedIn = participantIndex < event.checkedInCount
  const eventStart = new Date(event.startTime).getTime()
  const eventEnd = Math.min(Date.now(), new Date(event.endTime).getTime())
  const checkedInAt = checkedIn
    ? new Date(eventStart + (eventEnd - eventStart) * (participantIndex + 1) / (event.checkedInCount + 1)).toISOString()
    : null
  return {
    id: `ticket-${participant.id}`,
    code: `DEMO-${event.id.toUpperCase()}-${participant.rollNumber}`,
    eventId: event.id,
    participantId: participant.id,
    issuedAt: participant.registeredAt,
    status: checkedIn ? 'checked_in' : 'valid',
    checkedInAt,
  }
})

const attendance = tickets
  .filter((ticket) => ticket.status === 'checked_in')
  .map((ticket) => ({
    id: `attendance-${ticket.id}`,
    eventId: ticket.eventId,
    participantId: ticket.participantId,
    ticketId: ticket.id,
    checkedInAt: ticket.checkedInAt,
    method: 'qr',
  }))

export const mockStore = {
  events: demoEventRecords,
  participants,
  tickets,
  attendance,
}
