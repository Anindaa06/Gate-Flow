import { mockStore } from './mockStore.js'
import { cloneMock, createMockId, mockDelay, requireMockMode } from './mockUtils.js'

export async function registerParticipant(eventId, participantData) {
  requireMockMode('Participant service')
  await mockDelay()

  if (eventId && typeof eventId === 'object') {
    participantData = eventId
    eventId = participantData.eventId
  }
  const event = mockStore.events.find((item) => item.id === eventId)
  if (!event) throw new Error('Choose a valid event before registering.')

  const name = participantData?.name?.trim()
  const email = participantData?.email?.trim().toLowerCase()
  if (!name || !email) throw new Error('Participant name and email are required.')
  if (mockStore.participants.some((item) => item.eventId === eventId && item.email.toLowerCase() === email)) {
    throw new Error('This email is already registered for the event.')
  }
  if (event.capacity > 0 && event.registeredCount >= event.capacity) throw new Error('This event has reached capacity.')

  const participant = {
    id: createMockId('participant'),
    eventId,
    name,
    email,
    rollNumber: participantData.rollNumber?.trim() || null,
    registeredAt: new Date().toISOString(),
    status: 'registered',
  }
  mockStore.participants.push(participant)
  event.registeredCount += 1
  return cloneMock(participant)
}
