import { useEffect, useState } from 'react'
import { subscribeSyncStatus } from './queue.js'

export default function SyncStatusBanner() {
  const [sync, setSync] = useState(null)
  useEffect(() => subscribeSyncStatus(setSync), [])
  const label = sync?.status === 'syncing' ? 'Syncing…' : sync?.pending ? `Queued (${sync.pending} pending)` : 'All synced'
  return <div className={`sync-status-banner sync-status-banner--${sync?.status || 'synced'}`} role="status">{label}</div>
}
