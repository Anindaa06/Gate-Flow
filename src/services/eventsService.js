import { mockStore } from './mockStore.js'
import { cloneMock, createMockId, mockDelay, requireMockMode } from './mockUtils.js'

export async function listEvents(filters = {}) {
  requireMockMode('Event service')
  await mockDelay()
  const { status, search, limit } = filters
  let events = [...mockStore.events]
  if (status) events = events.filter((event) => event.status === status)
  if (search?.trim()) {
    const query = search.trim().toLowerCase()
    events = events.filter((event) => `${event.name} ${event.description} ${event.location}`.toLowerCase().includes(query))
  }
  events.sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
  if (Number.isInteger(limit) && limit >= 0) events = events.slice(0, limit)
  return cloneMock(events)
}

export async function getEvent(eventId) {
  requireMockMode('Event service')
  await mockDelay()
  const event = mockStore.events.find((item) => item.id === eventId)
  if (!event) throw new Error(`Event “${eventId}” was not found.`)
  return cloneMock(event)
}

export async function createEvent(eventData) {
  requireMockMode('Event service')
  await mockDelay()
  const name = eventData?.name?.trim()
  if (!name) throw new Error('An event name is required.')

  const startsAt = eventData.startsAt || eventData.date
  if (startsAt && Number.isNaN(new Date(startsAt).getTime())) throw new Error('Enter a valid event start date.')

  const event = {
    id: createMockId('evt'),
    name,
    description: eventData.description?.trim() || '',
    category: eventData.category?.trim() || 'Campus event',
    location: eventData.location?.trim() || 'Location to be announced',
    startsAt: startsAt ? new Date(startsAt).toISOString() : null,
    endsAt: eventData.endsAt ? new Date(eventData.endsAt).toISOString() : null,
    capacity: Number(eventData.capacity) > 0 ? Number(eventData.capacity) : 200,
    registeredCount: 0,
    checkedInCount: 0,
    status: eventData.status || 'upcoming',
    createdAt: new Date().toISOString(),
  }
  mockStore.events.push(event)
  return cloneMock(event)
}
