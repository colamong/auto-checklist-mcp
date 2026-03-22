import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { cookies, headers } from 'next/headers'
import { getPreferredLocale } from './i18n'
import './globals.css'

export const metadata: Metadata = {
  title: 'Auto Checklist',
  description: 'Local checklist viewer for captured coding-agent handoff items.',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode
}>) {
  const cookieStore = await cookies()
  const headerStore = await headers()
  const locale = getPreferredLocale(
    cookieStore.get('ui-language')?.value,
    headerStore.get('accept-language'),
  )
  const theme = cookieStore.get('ui-theme')?.value
  const accent = cookieStore.get('ui-accent')?.value ?? 'amber'
  const fontScale = cookieStore.get('ui-font-scale')?.value ?? 'md'

  return (
    <html
      data-accent={accent}
      data-font-scale={fontScale}
      data-theme={theme === 'light' || theme === 'dark' ? theme : undefined}
      lang={locale}
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  )
}
