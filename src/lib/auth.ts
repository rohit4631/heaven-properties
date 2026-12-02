import { cookies } from 'next/headers'
import crypto from 'crypto'

const JWT_SECRET = process.env.AUTH_SECRET || 'hevan-property-super-secret-key-2026'

export interface UserSession {
  id: string
  phone: string
  fullName?: string | null
  name?: string | null
  email?: string | null
  role: string
  isAdmin?: boolean
}

export function signToken(payload: Record<string, any>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url')
  const body = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })).toString('base64url')
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url')
  return `${header}.${body}.${signature}`
}

export function verifyToken(token: string): any | null {
  try {
    const [header, body, signature] = token.split('.')
    if (!header || !body || !signature) return null

    const expectedSig = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${body}`)
      .digest('base64url')

    if (signature !== expectedSig) return null

    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))
    if (payload.exp && Date.now() > payload.exp) return null

    return payload
  } catch (e) {
    return null
  }
}

export async function getCurrentUser(): Promise<UserSession | null> {
  const cookieStore = cookies()
  const token = cookieStore.get('hevan_session')?.value
  if (!token) return null
  return verifyToken(token)
}

export async function getCurrentAdmin(): Promise<UserSession | null> {
  const cookieStore = cookies()
  const token = cookieStore.get('hevan_admin_session')?.value
  if (!token) return null
  const user = verifyToken(token)
  if (!user || user.role !== 'superadmin' && user.role !== 'admin') return null
  return user
}

export async function getCurrentAgent(): Promise<any | null> {
  const cookieStore = cookies()
  const token = cookieStore.get('hevan_agent_session')?.value
  if (!token) return null
  const agent = verifyToken(token)
  if (!agent || !agent.isAgent) return null
  return agent
}
