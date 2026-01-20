import './globals.css'
import { Barlow } from 'next/font/google'

const barlow = Barlow({ subsets: ['latin'], weight: ['400', '500', '600', '700'] })

export const metadata = { title: 'BluePilot Demo', description: 'Inventory Demo' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${barlow.className} bg-[#F4F7F9] text-slate-900`}>
        {children}
      </body>
    </html>
  )
}
