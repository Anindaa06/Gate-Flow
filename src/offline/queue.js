import { del, get, keys, set } from 'idb-keyval'

const KEY_PREFIX = 'checkin:'
const STATUS_KEY = 'gate-flow:sync-status'
const listeners = new Set()
let syncing = false

function announce(status, pending) {
  const value = { status, pending }
  try { localStorage.setItem(STATUS_KEY, JSON.stringify(value)) } catch { /* storage may be unavailable */ }
  listeners.forEach((listener) => listener(value))
}

export async function getQueue() {
  const queueKeys = (await keys()).filter((key) => typeof key === 'string' && key.startsWith(KEY_PREFIX))
  return Promise.all(queueKeys.map((key) => get(key)))
}

export async function queueCheckin(entry) {
  const key = `${KEY_PREFIX}${entry.id}`
  if (!(await get(key))) await set(key, { ...entry, attempts: 0, nextAttemptAt: 0 })
  announce('queued', (await getQueue()).length)
}

export function subscribeSyncStatus(listener) {
  listeners.add(listener)
  try { listener(JSON.parse(localStorage.getItem(STATUS_KEY) || 'null')) } catch { listener(null) }
  return () => listeners.delete(listener)
}

export async function syncQueue(send) {
  if (syncing || !navigator.onLine) return
  syncing = true
  try {
    let queue = await getQueue()
    if (!queue.length) { announce('synced', 0); return }
    announce('syncing', queue.length)
    for (const item of queue) {
      if (!navigator.onLine) break
      if (item.nextAttemptAt > Date.now()) continue
      try {
        const response = await send(item)
        if (response?.result) await del(`${KEY_PREFIX}${item.id}`)
      } catch {
        const attempts = item.attempts + 1
        await set(`${KEY_PREFIX}${item.id}`, { ...item, attempts, nextAttemptAt: Date.now() + Math.min(15_000 * (2 ** (attempts - 1)), 15 * 60_000) })
      }
    }
    queue = await getQueue()
    announce(queue.length ? 'queued' : 'synced', queue.length)
  } finally { syncing = false }
}
