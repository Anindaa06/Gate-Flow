import { AuthenticationDetails, CognitoUser, CognitoUserAttribute, CognitoUserPool } from 'amazon-cognito-identity-js'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { demoFaculty, demoStudents } from '../mock/demoData.js'
import { apiFetch, AUTH_TOKEN_STORAGE_KEY } from '../services/api.js'

const STORAGE_KEY = 'gate-flow.mock-user'
const ACCOUNTS_STORAGE_KEY = 'gate-flow.mock-accounts'
export const USE_MOCK_AUTH = String(import.meta.env.VITE_USE_MOCK ?? 'true').toLowerCase() !== 'false'

const sampleAccounts = [demoFaculty, ...demoStudents]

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

function getPool() {
  const poolId = import.meta.env.VITE_COGNITO_USER_POOL_ID
  const clientId = import.meta.env.VITE_COGNITO_CLIENT_ID
  const region = import.meta.env.VITE_AWS_REGION
  if (!poolId || !clientId || !region) {
    throw new Error('Configure VITE_COGNITO_USER_POOL_ID, VITE_COGNITO_CLIENT_ID, and VITE_AWS_REGION to use Cognito.')
  }
  if (!poolId.startsWith(`${region}_`)) throw new Error('VITE_AWS_REGION must match the region in VITE_COGNITO_USER_POOL_ID.')
  return new CognitoUserPool({ UserPoolId: poolId, ClientId: clientId, Storage: window.sessionStorage })
}

function createCognitoUser(pool, email) {
  return new CognitoUser({ Username: email.trim().toLowerCase(), Pool: pool })
}

function toCognitoUser(session) {
  const payload = session.getIdToken().decodePayload()
  const groups = payload['cognito:groups'] || []
  const role = ['faculty', 'student'].find((group) => groups.includes(group))
  if (!role) throw new Error('Your account is not assigned to the faculty or student Cognito group.')
  const idToken = session.getIdToken().getJwtToken()
  window.sessionStorage.setItem(AUTH_TOKEN_STORAGE_KEY, idToken)
  return normalizeUser({ name: payload.name || payload.given_name || payload.email, email: payload.email, role })
}

function authenticateCognitoUser(pool, email, password) {
  const cognitoUser = createCognitoUser(pool, email)
  const details = new AuthenticationDetails({ Username: email.trim().toLowerCase(), Password: password })
  return new Promise((resolve, reject) => {
    cognitoUser.authenticateUser(details, {
      onSuccess: resolve,
      onFailure: reject,
      newPasswordRequired: () => reject(new Error('Your account requires a password update. Contact your Gate-Flow administrator.')),
      mfaRequired: () => reject(new Error('Multi-factor authentication is required but is not enabled in this app yet.')),
      totpRequired: () => reject(new Error('Authenticator verification is required but is not enabled in this app yet.')),
    })
  })
}

function getCurrentSession(cognitoUser) {
  return new Promise((resolve, reject) => cognitoUser.getSession((error, session) => {
    if (error) reject(error)
    else if (!session?.isValid()) reject(new Error('Your Cognito session has expired.'))
    else resolve(session)
  }))
}

function saveCognitoParticipant(profile, user) {
  return apiFetch('/participants', {
    method: 'POST',
    body: {
      name: profile.name.trim(),
      email: profile.email.trim().toLowerCase(),
      role: user.role,
      ...(user.role === 'student' ? { rollNo: profile.rollNumber.trim() } : {}),
    },
  })
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readMockSession)
  const [isLoading, setIsLoading] = useState(!USE_MOCK_AUTH)

  useEffect(() => {
    if (USE_MOCK_AUTH || typeof window === 'undefined') return
    let active = true
    async function restoreSession() {
      try {
        const cognitoUser = getPool().getCurrentUser()
        if (!cognitoUser) return
        const session = await getCurrentSession(cognitoUser)
        if (active) setUser(toCognitoUser(session))
      } catch {
        if (active) {
          window.sessionStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
          setUser(null)
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }
    restoreSession()
    return () => { active = false }
  }, [])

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
    if (USE_MOCK_AUTH) {
      const normalizedEmail = email.trim().toLowerCase()
      const sampleAccount = sampleAccounts.find((item) => item.email.toLowerCase() === normalizedEmail && item.password === password)
      let nextUser = sampleAccount
      if (!sampleAccount) {
        const registeredAccount = registeredAccounts.find((item) => item.email.toLowerCase() === normalizedEmail)
        if (!registeredAccount || await hashPassword(password, registeredAccount.salt) !== registeredAccount.passwordHash) {
          throw new Error('Email or password is incorrect. Try one of the demo accounts below.')
        }
        nextUser = registeredAccount
      }
      return saveSession(nextUser)
    }

    const pool = getPool()
    const session = await authenticateCognitoUser(pool, email, password)
    try {
      return saveSession(toCognitoUser(session))
    } catch (error) {
      pool.getCurrentUser()?.signOut()
      window.sessionStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
      throw error
    }
  }, [saveSession])

  const register = useCallback(async ({ name, email, password, role, rollNumber }) => {
    if (!['faculty', 'student'].includes(role)) throw new Error('Choose whether you are registering as faculty or a student.')
    if (role === 'student' && !rollNumber?.trim()) throw new Error('Enter your student roll number.')
    if (USE_MOCK_AUTH) {
      const normalizedEmail = email.trim().toLowerCase()
      if ([...sampleAccounts, ...registeredAccounts].some((item) => item.email.toLowerCase() === normalizedEmail)) {
        throw new Error('An account with that email already exists.')
      }
      if (!globalThis.crypto?.getRandomValues) throw new Error('Secure browser storage is unavailable. Use a modern browser to continue.')
      const salt = Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')
      const passwordHash = await hashPassword(password, salt)
      const nextUser = { name: name.trim(), email: normalizedEmail, role }
      registeredAccounts.push({ ...nextUser, salt, passwordHash, rollNumber: role === 'student' ? rollNumber.trim() : undefined })
      try { window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(registeredAccounts)) } catch { /* Keep the registration in memory for this session. */ }
      return saveSession(nextUser)
    }

    const pool = getPool()
    const normalizedEmail = email.trim().toLowerCase()
    const attributes = [
      new CognitoUserAttribute({ Name: 'name', Value: name.trim() }),
      new CognitoUserAttribute({ Name: 'email', Value: normalizedEmail }),
    ]
    await new Promise((resolve, reject) => {
      pool.signUp(normalizedEmail, password, attributes, [], (error, result) => {
        if (error) reject(error)
        else resolve(result)
      }, { role })
    })
    return { requiresConfirmation: true, email: normalizedEmail }
  }, [saveSession])

  const confirmRegistration = useCallback(async ({ email, code, password, profile }) => {
    const pool = getPool()
    const cognitoUser = createCognitoUser(pool, email)
    await new Promise((resolve, reject) => cognitoUser.confirmRegistration(code.trim(), true, (error, result) => {
      if (error) reject(error)
      else resolve(result)
    }))
    const session = await authenticateCognitoUser(pool, email, password)
    let signedInUser
    try {
      signedInUser = saveSession(toCognitoUser(session))
    } catch (error) {
      pool.getCurrentUser()?.signOut()
      window.sessionStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
      throw error
    }
    await saveCognitoParticipant(profile, signedInUser)
    return signedInUser
  }, [saveSession])

  const logout = useCallback(async () => {
    if (!USE_MOCK_AUTH && typeof window !== 'undefined') {
      try { getPool().getCurrentUser()?.signOut() } catch { /* Always clear the local session. */ }
      window.sessionStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
    }
    saveSession(null)
  }, [saveSession])

  const value = useMemo(() => ({ user, isLoading, login, register, confirmRegistration, logout, isMock: USE_MOCK_AUTH }), [user, isLoading, login, register, confirmRegistration, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}
