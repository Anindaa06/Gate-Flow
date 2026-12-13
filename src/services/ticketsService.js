import { mockStore } from './mockStore.js'
import { cloneMock, createMockId, mockDelay, requireMockMode } from './mockUtils.js'

export async function generateTicket(participantId, eventId) {
  requireMockMode('Ticket service')
  await mockDelay()

  if (participantId && typeof participantId === 'object') {
    eventId = participantId.eventId
    participantId = participantId.participantId
  }
  const participant = mockStore.participants.find((item) => item.id === participantId)
  if (!participant) throw new Error('The participant was not found.')
  const targetEventId = eventId || participant.eventId
  if (participant.eventId !== targetEventId) throw new Error('The participant is not registered for this event.')
  const event = mockStore.events.find((item) => item.id === targetEventId)
  if (!event) throw new Error('The event was not found.')

  const existingTicket = mockStore.tickets.find((item) => item.participantId === participantId && item.eventId === targetEventId)
  if (existingTicket) return cloneMock(existingTicket)

  const sequence = String(mockStore.tickets.filter((item) => item.eventId === targetEventId).length + 1).padStart(3, '0')
  const eventCode = event.name.toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 12) || 'EVENT'
  const ticket = {
    id: createMockId('ticket'),
    code: `GF-${eventCode}-${new Date(event.startsAt || Date.now()).getFullYear()}-${sequence}`,
    eventId: targetEventId,
    participantId,
    issuedAt: new Date().toISOString(),
    status: 'valid',
    checkedInAt: null,
    qrPayload: JSON.stringify({ ticketId: mockStore.tickets.length + 1, eventId: targetEventId, participantId }),
  }
  mockStore.tickets.push(ticket)
  return cloneMock(ticket)
}

export async function validateTicket(ticketCode) {
  requireMockMode('Ticket service')
  await mockDelay()
  const ticket = mockStore.tickets.find((item) => item.code === ticketCode || item.id === ticketCode)
  if (!ticket) return { valid: false, reason: 'ticket_not_found' }

  const participant = mockStore.participants.find((item) => item.id === ticket.participantId)
  const event = mockStore.events.find((item) => item.id === ticket.eventId)
  if (ticket.status === 'checked_in') {
    return { valid: false, reason: 'already_checked_in', ticket: cloneMock(ticket), participant: cloneMock(participant), event: cloneMock(event) }
  }
  if (ticket.status !== 'valid') {
    return { valid: false, reason: 'ticket_not_valid', ticket: cloneMock(ticket), participant: cloneMock(participant), event: cloneMock(event) }
  }
  return { valid: true, reason: null, ticket: cloneMock(ticket), participant: cloneMock(participant), event: cloneMock(event) }
}
