import './globals.css'

export const metadata = {
  title: 'QR Code Generator',
  description: 'Create custom QR codes with logo integration and color customization',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background">
        {children}
      </body>
    </html>
  )
}