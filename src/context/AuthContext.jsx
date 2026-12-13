import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const STORAGE_KEY = 'gate-flow.mock-user'
const ACCOUNTS_STORAGE_KEY = 'gate-flow.mock-accounts'
export const USE_MOCK_AUTH = String(import.meta.env.VITE_USE_MOCK ?? 'true').toLowerCase() !== 'false'

const sampleAccounts = [
  { name: 'Alex Morgan', email: 'alex.morgan@gateflow.demo', password: 'gateflow123', role: 'faculty' },
  { name: 'Jamie Smith', email: 'jamie.smith@gateflow.demo', password: 'gateflow123', role: 'student' },
]

// Registered demo accounts live for the current browser session. The active mock
// session is persisted separately so a page refresh keeps the user signed in.
function readRegisteredAccounts() {
  if (!USE_MOCK_AUTH || typeof window === 'undefined') return []
  try {
    const accounts = JSON.parse(window.localStorage.getItem(ACCOUNTS_STORAGE_KEY) || '[]')
    return Array.isArray(accounts) ? accounts.filter((account) => account && account.email && account.passwordHash && account.salt) : []
  } catch {
    return []
  }
}

const registeredAccounts = readRegisteredAccounts()

export const AuthContext = createContext(null)

function normalizeUser(value) {
  if (!value || !['faculty', 'student'].includes(value.role)) return null
  return { name: String(value.name || ''), email: String(value.email || ''), role: value.role }
}

function readMockSession() {
  if (!USE_MOCK_AUTH || typeof window === 'undefined') return null
  try {
    return normalizeUser(JSON.parse(window.localStorage.getItem(STORAGE_KEY) || 'null'))
  } catch {
    return null
  }
}

async function hashPassword(password, salt) {
  if (!globalThis.crypto?.subtle) throw new Error('Secure browser storage is unavailable. Use a modern browser to continue.')
  const bytes = new TextEncoder().encode(`${salt}:${password}`)
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readMockSession)

  const saveSession = useCallback((nextUser) => {
    const normalized = normalizeUser(nextUser)
    setUser(normalized)
    if (USE_MOCK_AUTH && typeof window !== 'undefined') {
      try {
        if (normalized) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized))
        else window.localStorage.removeItem(STORAGE_KEY)
      } catch { /* Keep the in-memory session if browser storage is unavailable. */ }
    }
    return normalized
  }, [])

  const login = useCallback(async ({ email, password }) => {
    let nextUser
    if (USE_MOCK_AUTH) {
      const normalizedEmail = email.trim().toLowerCase()
      const sampleAccount = sampleAccounts.find((item) => item.email.toLowerCase() === normalizedEmail && item.password === password)
      if (sampleAccount) nextUser = sampleAccount
      else {
        const registeredAccount = registeredAccounts.find((item) => item.email.toLowerCase() === normalizedEmail)
        if (!registeredAccount || await hashPassword(password, registeredAccount.salt) !== registeredAccount.passwordHash) {
          throw new Error('Email or password is incorrect. Try one of the demo accounts below.')
        }
        nextUser = registeredAccount
      }
    } else throw new Error('Live authentication is not connected yet. Enable VITE_USE_MOCK to use demo accounts.')
    return saveSession(nextUser)
  }, [saveSession])

  const register = useCallback(async ({ name, email, password, role, rollNumber }) => {
    if (!['faculty', 'student'].includes(role)) throw new Error('Choose whether you are registering as faculty or a student.')
    if (role === 'student' && !rollNumber?.trim()) throw new Error('Enter your student roll number.')
    let nextUser
    if (USE_MOCK_AUTH) {
      const normalizedEmail = email.trim().toLowerCase()
      if ([...sampleAccounts, ...registeredAccounts].some((item) => item.email.toLowerCase() === normalizedEmail)) {
        throw new Error('An account with that email already exists.')
      }
      if (!globalThis.crypto?.getRandomValues) throw new Error('Secure browser storage is unavailable. Use a modern browser to continue.')
      const salt = Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
      const passwordHash = await hashPassword(password, salt)
      nextUser = { name: name.trim(), email: normalizedEmail, role }
      registeredAccounts.push({ ...nextUser, salt, passwordHash, rollNumber: role === 'student' ? rollNumber.trim() : undefined })
      try {
        window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(registeredAccounts))
      } catch { /* The current registration can still be used for this browser session. */ }
    } else throw new Error('Live authentication is not connected yet. Enable VITE_USE_MOCK to use demo accounts.')
    return saveSession(nextUser)
  }, [saveSession])

  const logout = useCallback(async () => {
    saveSession(null)
  }, [saveSession])

  const value = useMemo(() => ({ user, login, register, logout, isMock: USE_MOCK_AUTH }), [user, login, register, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}

