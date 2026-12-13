export const USE_MOCK_SERVICES = String(import.meta.env.VITE_USE_MOCK ?? 'true').toLowerCase() !== 'false'

export function requireMockMode(serviceName) {
  if (!USE_MOCK_SERVICES) {
    throw new Error(`${serviceName} is not connected to a backend yet. Enable VITE_USE_MOCK to use sample data.`)
  }
}

export function mockDelay(milliseconds = 220) {
  return new Promise((resolve) => globalThis.setTimeout(resolve, milliseconds))
}

export function cloneMock(value) {
  if (typeof structuredClone === 'function') return structuredClone(value)
  return JSON.parse(JSON.stringify(value))
}

export function createMockId(prefix) {
  const suffix = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`
  return `${prefix}-${suffix}`
}
