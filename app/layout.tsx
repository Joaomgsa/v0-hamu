import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Hamu Brasil — Gestão de Processos Trabalhistas',
  description: 'Plataforma SaaS B2B para automação de compliance trabalhista. Gerencie processos judiciais, prazos, audiências, documentos e analytics preditivos em um único lugar.',
  generator: 'v0.app',
  keywords: ['gestão jurídica', 'processos trabalhistas', 'compliance', 'legal tech', 'advogado', 'CLT'],
  authors: [{ name: 'Hamu Brasil' }],
}

export const viewport: Viewport = {
  themeColor: '#1b5e88',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={`${_geist.className} ${_geistMono.className} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}
