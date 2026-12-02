import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: {
    default: 'Hevan Admin',
    template: '%s | Hevan Admin',
  },
  description: 'Hevan Property Admin Console & Management Platform',
}

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
