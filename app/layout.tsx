import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MathMode - Practice Math Problems',
  description: 'A clean, modern website to help people practice math problems with addition, subtraction, multiplication, and division.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen flex flex-col">
          <header className="bg-white shadow-sm border-b border-gray-200">
            <div className="max-w-4xl mx-auto px-4 py-4">
              <h1 className="text-3xl font-bold text-primary-600">MathMode</h1>
              <p className="text-gray-600 mt-1">Practice makes perfect!</p>
            </div>
          </header>
          <main className="flex-1 flex items-center justify-center p-4">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
