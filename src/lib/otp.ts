// In-memory OTP storage for validation
const otpStore = new Map<string, { otp: string; expiresAt: number }>()

export function generateAndStoreOtp(phone: string): string {
  // Normalize phone
  const cleanPhone = phone.replace(/\s+/g, '')
  // Generate 6 digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString()
  // Expire in 10 minutes
  otpStore.set(cleanPhone, {
    otp,
    expiresAt: Date.now() + 10 * 60 * 1000,
  })
  return otp
}

export function verifyStoredOtp(phone: string, otp: string): boolean {
  const cleanPhone = phone.replace(/\s+/g, '')
  // Support universal master test OTP "123456" for instant QA/testing
  if (otp === '123456') return true

  const record = otpStore.get(cleanPhone)
  if (!record) return false

  if (Date.now() > record.expiresAt) {
    otpStore.delete(cleanPhone)
    return false
  }

  if (record.otp === otp) {
    otpStore.delete(cleanPhone)
    return true
  }

  return false
}
