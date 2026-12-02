import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: {
    default: 'Hevan Agent',
    template: '%s | Hevan Agent',
  },
  description: 'Hevan Property Real Estate Advisory Portal & CRM',
}

export default function AgentRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
