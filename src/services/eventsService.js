import { mockStore } from './mockStore.js'
import apiFetch from './api.js'
import { cloneMock, createMockId, mockDelay, requireMockMode, USE_MOCK_SERVICES } from './mockUtils.js'

function toContractEvent(event) {
  return {
    eventId: event.id,
    title: event.name,
    venue: event.location,
    description: event.description,
    startTime: event.startsAt,
    endTime: event.endsAt,
    checkedInCount: event.checkedInCount,
  }
}

function getEventStatus(event, now = Date.now()) {
  const start = new Date(event.startsAt).getTime()
  const end = new Date(event.endsAt).getTime()
  if (!Number.isFinite(start) || !Number.isFinite(end)) return 'upcoming'
  if (now < start) return 'upcoming'
  if (now > end) return 'ended'
  return 'live'
}

export async function listEvents(filters = {}) {
  requireMockMode('Event service')
  await mockDelay()
  const { status, search, limit } = filters
  let events = [...mockStore.events]
  if (status) events = events.filter((event) => getEventStatus(event) === status)
  if (search?.trim()) {
    const query = search.trim().toLowerCase()
    events = events.filter((event) => `${event.name} ${event.description} ${event.location}`.toLowerCase().includes(query))
  }
  events.sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
  if (Number.isInteger(limit) && limit >= 0) events = events.slice(0, limit)
  return cloneMock(events.map(toContractEvent))
}

export async function getEvent(eventId) {
  if (!USE_MOCK_SERVICES) return apiFetch(`/events/${encodeURIComponent(eventId)}`)
  requireMockMode('Event service')
  await mockDelay()
  const event = mockStore.events.find((item) => item.id === eventId)
  if (!event) throw new Error(`Event "${eventId}" was not found.`)
  return cloneMock(toContractEvent(event))
}

export async function getEventQr(eventId) {
  if (!USE_MOCK_SERVICES) return apiFetch(`/events/${encodeURIComponent(eventId)}/qr`)
  requireMockMode('Event QR service')
  await mockDelay()

  const event = mockStore.events.find((item) => item.id === eventId)
  if (!event) throw new Error(`Event "${eventId}" was not found.`)
  const now = Date.now()
  const startsAt = new Date(event.startsAt).getTime()
  const endsAt = new Date(event.endsAt).getTime()
  if (!Number.isFinite(startsAt) || !Number.isFinite(endsAt) || now < startsAt || now > endsAt) {
    throw new Error('A check-in QR is only available while this event is in progress.')
  }

  return {
    token: createMockId('demo-token'),
    expiresAt: new Date(now + 30_000).toISOString(),
  }
}

export async function exportEventAttendance(eventId) {
  if (!USE_MOCK_SERVICES) return apiFetch(`/events/${encodeURIComponent(eventId)}/export`)
  requireMockMode('Attendance export service')
  await mockDelay()

  const event = mockStore.events.find((item) => item.id === eventId)
  if (!event) throw new Error(`Event "${eventId}" was not found.`)
  const rows = [['participantId', 'name', 'rollNo', 'checkInTime']]
  for (const record of mockStore.attendance.filter((item) => item.eventId === eventId)) {
    const participant = mockStore.participants.find((item) => item.id === record.participantId)
    rows.push([record.participantId, participant?.name || 'Guest', participant?.rollNumber || '', record.checkedInAt])
  }
  const csv = `\uFEFF${rows.map((row) => row.map((cell) => `"${String(cell ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n')}`
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  return { url: URL.createObjectURL(blob) }
}

export async function createEvent(eventData) {
  requireMockMode('Event service')
  await mockDelay()
  const name = eventData?.title?.trim()
  if (!name) throw new Error('An event name is required.')
  if (!eventData.venue?.trim()) throw new Error('An event venue is required.')
  if (!eventData.description?.trim()) throw new Error('An event description is required.')

  const startsAt = eventData.startTime
  const endsAt = eventData.endTime
  if (!startsAt || Number.isNaN(new Date(startsAt).getTime())) throw new Error('Enter a valid event start date and time.')
  if (!endsAt || Number.isNaN(new Date(endsAt).getTime())) throw new Error('Enter a valid event end date and time.')
  if (new Date(endsAt) <= new Date(startsAt)) throw new Error('The end time must be after the start time.')

  const event = {
    id: createMockId('evt'),
    name,
    description: eventData.description?.trim() || '',
    category: eventData.category?.trim() || 'Campus event',
    location: eventData.venue?.trim() || 'Location to be announced',
    startsAt: new Date(startsAt).toISOString(),
    endsAt: new Date(endsAt).toISOString(),
    capacity: 200,
    registeredCount: 0,
    checkedInCount: 0,
    status: 'upcoming',
    createdAt: new Date().toISOString(),
  }
  mockStore.events.push(event)
  return { eventId: event.id }
}
