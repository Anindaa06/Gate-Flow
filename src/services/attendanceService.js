import { mockStore } from './mockStore.js'
import apiFetch from './api.js'
import { cloneMock, createMockId, mockDelay, requireMockMode, USE_MOCK_SERVICES } from './mockUtils.js'

export async function markAttendance(ticketCode, eventId) {
  requireMockMode('Attendance service')
  await mockDelay()
  const ticket = mockStore.tickets.find((item) => item.code === ticketCode || item.id === ticketCode)
  if (!ticket) return { success: false, reason: 'ticket_not_found' }
  if (eventId && ticket.eventId !== eventId) return { success: false, reason: 'event_mismatch' }
  if (ticket.status === 'checked_in') {
    return { success: false, reason: 'already_checked_in', checkedInAt: ticket.checkedInAt }
  }
  if (ticket.status !== 'valid') return { success: false, reason: 'ticket_not_valid' }

  const participant = mockStore.participants.find((item) => item.id === ticket.participantId)
  const event = mockStore.events.find((item) => item.id === ticket.eventId)
  if (!participant || !event) return { success: false, reason: 'ticket_not_valid' }

  const checkedInAt = new Date().toISOString()
  ticket.status = 'checked_in'
  ticket.checkedInAt = checkedInAt
  participant.status = 'checked_in'
  event.checkedInCount += 1
  const record = {
    id: createMockId('attendance'),
    eventId: event.id,
    participantId: participant.id,
    ticketId: ticket.id,
    checkedInAt,
    method: 'qr',
  }
  mockStore.attendance.push(record)
  return { success: true, record: cloneMock(record), participant: cloneMock(participant), event: cloneMock(event) }
}

export async function getAttendance(eventId) {
  if (!USE_MOCK_SERVICES) return apiFetch(`/events/${encodeURIComponent(eventId)}/attendance`)
  requireMockMode('Attendance service')
  await mockDelay()
  const event = mockStore.events.find((item) => item.id === eventId)
  if (!event) throw new Error('The event was not found.')
  const attendance = mockStore.attendance.filter((item) => item.eventId === eventId)
  const records = attendance.map((item) => {
    const participant = mockStore.participants.find((entry) => entry.id === item.participantId)
    return {
      participantId: item.participantId,
      name: participant?.name || 'Guest',
      rollNo: participant?.rollNumber || '',
      checkInTime: item.checkedInAt,
    }
  })
  return {
    count: event.checkedInCount,
    registeredCount: event.registeredCount,
    records: cloneMock(records),
  }
}
