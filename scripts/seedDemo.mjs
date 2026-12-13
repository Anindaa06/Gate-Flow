import { demoEvents } from '../src/mock/demoData.js'

const apiBaseUrl = process.env.VITE_API_BASE_URL?.trim()
const token = process.env.COGNITO_ID_TOKEN?.trim()

function getErrorMessage(body) {
  if (typeof body === 'string' && body.trim()) return body.slice(0, 300)
  if (typeof body?.error === 'string') return body.error
  if (typeof body?.message === 'string') return body.message
  return 'The API returned an unsuccessful response.'
}

async function seedEvents() {
  if (!apiBaseUrl) throw new Error('Set VITE_API_BASE_URL before running the demo seeder.')
  if (!token) throw new Error('Set COGNITO_ID_TOKEN to a faculty ID token before running the demo seeder.')

  let baseUrl
  try {
    baseUrl = new URL(apiBaseUrl)
  } catch {
    throw new Error('VITE_API_BASE_URL must be a valid absolute URL.')
  }
  if (!['http:', 'https:'].includes(baseUrl.protocol)) {
    throw new Error('VITE_API_BASE_URL must use HTTP or HTTPS.')
  }

  const endpoint = `${apiBaseUrl.replace(/\/+$/, '')}/events`
  for (const event of demoEvents) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: event.title,
        venue: event.venue,
        description: event.description,
        startTime: event.startTime,
        endTime: event.endTime,
      }),
    })

    const responseText = await response.text()
    let responseBody = responseText
    try {
      responseBody = responseText ? JSON.parse(responseText) : null
    } catch {
      // Keep the response text for the error message when the server does not return JSON.
    }

    if (!response.ok) {
      throw new Error(`POST /events failed with HTTP ${response.status}: ${getErrorMessage(responseBody)}`)
    }
    if (typeof responseBody?.eventId !== 'string' || !responseBody.eventId) {
      throw new Error(`POST /events did not return an eventId for "${event.title}".`)
    }
    console.log(`Created "${event.title}" (${responseBody.eventId}).`)
  }
}

seedEvents().catch((error) => {
  console.error(error.message || 'Demo event seeding failed.')
  process.exitCode = 1
})
