import { useEffect } from 'react'
import { apiFetch } from '../services/api.js'
import { markAttendance } from '../services/attendanceService.js'
import { USE_MOCK_SERVICES } from '../services/mockUtils.js'
import { syncQueue } from './queue.js'

async function send(item) {
  if (!USE_MOCK_SERVICES) return apiFetch('/checkin', { method: 'POST', timeoutMs: 3000, body: { eventId: item.eventId, token: item.token, scannedAt: item.scannedAt } })
  const response = await markAttendance(item.token, item.eventId)
  return { result: response.success ? 'CHECKED_IN' : response.reason === 'already_checked_in' ? 'ALREADY_CHECKED_IN' : 'NO_TICKET' }
}

export default function SyncWorker() {
  useEffect(() => {
    const sync = () => { syncQueue(send) }
    const interval = window.setInterval(sync, 15_000)
    window.addEventListener('online', sync)
    sync()
    return () => { window.clearInterval(interval); window.removeEventListener('online', sync) }
  }, [])
  return null
}
