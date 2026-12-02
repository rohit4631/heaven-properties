import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function POST() {
  const cookieStore = cookies()
  cookieStore.delete('hevan_session')
  cookieStore.delete('hevan_admin_session')
  return NextResponse.json({ success: true })
}
