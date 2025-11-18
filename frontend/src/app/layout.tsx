import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Approval Workflow Orchestrator',
  description: 'Manage approval workflows and track instances',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <nav className="nav">
          <div className="nav-content">
            <h1>Approval Workflow</h1>
            <Link href="/">Home</Link>
            <Link href="/workflows">Workflows</Link>
            <Link href="/instances">Instances</Link>
            <Link href="/tasks">My Tasks</Link>
          </div>
        </nav>
        {children}
      </body>
    </html>
  )
}
