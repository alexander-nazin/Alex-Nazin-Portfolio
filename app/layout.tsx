import type { Metadata } from 'next'
import { Space_Grotesk, Inter, JetBrains_Mono, Playfair_Display } from 'next/font/google'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/sonner'
import { ChunkLoadErrorHandler } from '@/components/chunk-load-error-handler'

export const dynamic = 'force-dynamic'

const spaceGrotesk = Space_Grotesk({ 
  subsets: ['latin'], 
  variable: '--font-heading' 
})
const inter = Inter({ 
  subsets: ['latin'], 
  variable: '--font-sans' 
})
const jetbrainsMono = JetBrains_Mono({ 
  subsets: ['latin'], 
  variable: '--font-mono' 
})
const playfair = Playfair_Display({ 
  subsets: ['latin'], 
  variable: '--font-serif' 
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'https://alex-nazin-portfolio.vercel.app'),
  title: 'Alex Nazin — Freelance Learning Designer',
  description: 'I design and build creative learning experiences that actually work. Your universal partner for end-to-end instructional design.',
  keywords: [
    'Alex Nazin',
    'Learning Designer',
    'Instructional Design',
    'Freelance Learning Designer',
    'E-Learning',
    'Vyond Animation',
    'Course Architecture'
  ],
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
  openGraph: {
    title: 'Alex Nazin — Freelance Learning Designer',
    description: 'I design and build creative learning experiences that actually work. Your universal partner for end-to-end instructional design.',
    url: 'https://alex-nazin-portfolio.vercel.app',
    siteName: 'Alex Nazin Portfolio',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Alex Nazin — Freelance Learning Designer'
      }
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Alex Nazin — Freelance Learning Designer',
    description: 'I design and build creative learning experiences that actually work.',
    images: ['/og-image.png'],
  },
  verification: {
    // You can replace the placeholder string below with your code when you register on Google Search Console
    google: 'W8VT-CJRs7z90Et5CanBVs0Fkd9nyx_lv2G5dL1KeyA', 
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script src="https://apps.abacus.ai/chatllm/appllm-lib.js"></script>
      </head>
      <body className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} ${playfair.variable} font-sans`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          forcedTheme="dark"
          disableTransitionOnChange
        >
          {children}
          <Toaster />
          <ChunkLoadErrorHandler />
        </ThemeProvider>
      </body>
    </html>
  )
}