'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Upload, Download, Palette } from 'lucide-react'
import QRCode from 'qrcode'

export default function QRGenerator() {
  const [text, setText] = useState('https://example.com')
  const [foregroundColor, setForegroundColor] = useState('#000000')
  const [backgroundColor, setBackgroundColor] = useState('#ffffff')
  const [logo, setLogo] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)
  const [qrCodeUrl, setQrCodeUrl] = useState('')
  const canvasRef = useRef(null)
  const fileInputRef = useRef(null)

  // Generate QR Code
  const generateQRCode = async () => {
    if (!text.trim()) return

    try {
      const options = {
        width: 400,
        color: {
          dark: foregroundColor,
          light: backgroundColor
        },
        margin: 2,
        errorCorrectionLevel: 'H' // High error correction for logo overlay
      }

      const canvas = canvasRef.current
      await QRCode.toCanvas(canvas, text, options)
      
      if (logo) {
        addLogoToQR(canvas)
      }
      
      // Convert to data URL for display
      const dataUrl = canvas.toDataURL('image/png')
      setQrCodeUrl(dataUrl)
    } catch (error) {
      console.error('Error generating QR code:', error)
    }
  }

  // Add logo to QR code center
  const addLogoToQR = (canvas) => {
    const ctx = canvas.getContext('2d')
    const logoImg = new Image()
    
    logoImg.onload = () => {
      const canvasSize = canvas.width
      const logoSize = canvasSize * 0.2 // 20% of QR code size
      const x = (canvasSize - logoSize) / 2
      const y = (canvasSize - logoSize) / 2
      
      // Add white background circle for logo
      ctx.fillStyle = backgroundColor
      ctx.beginPath()
      ctx.arc(canvasSize/2, canvasSize/2, logoSize/2 + 10, 0, 2 * Math.PI)
      ctx.fill()
      
      // Draw logo
      ctx.drawImage(logoImg, x, y, logoSize, logoSize)
      
      // Update display
      const dataUrl = canvas.toDataURL('image/png')
      setQrCodeUrl(dataUrl)
    }
    
    logoImg.src = logoPreview
  }

  // Handle logo upload
  const handleLogoUpload = (event) => {
    const file = event.target.files[0]
    if (!file) return

    // Check file size (max 1MB)
    if (file.size > 1024 * 1024) {
      alert('Logo file size must be less than 1MB')
      return
    }

    // Check file type
    if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      alert('Please upload a PNG or JPG file')
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      setLogo(file)
      setLogoPreview(e.target.result)
    }
    reader.readAsDataURL(file)
  }

  // Remove logo
  const removeLogo = () => {
    setLogo(null)
    setLogoPreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Download QR code
  const downloadQRCode = () => {
    if (!qrCodeUrl) return

    const link = document.createElement('a')
    link.download = 'qrcode.png'
    link.href = qrCodeUrl
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Generate QR code whenever inputs change
  useEffect(() => {
    generateQRCode()
  }, [text, foregroundColor, backgroundColor, logoPreview])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            QR Code Generator
          </h1>
          <p className="text-lg text-gray-600">
            Create custom QR codes with logos and colors
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Controls */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5" />
                Customize Your QR Code
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Text Input */}
              <div className="space-y-2">
                <Label htmlFor="text">Text or URL</Label>
                <Input
                  id="text"
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Enter text or URL"
                  className="font-mono"
                />
              </div>

              {/* Color Controls */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="foreground">Foreground Color</Label>
                  <div className="flex gap-2">
                    <input
                      id="foreground"
                      type="color"
                      value={foregroundColor}
                      onChange={(e) => setForegroundColor(e.target.value)}
                      className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                    />
                    <Input
                      type="text"
                      value={foregroundColor}
                      onChange={(e) => setForegroundColor(e.target.value)}
                      className="flex-1 font-mono"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="background">Background Color</Label>
                  <div className="flex gap-2">
                    <input
                      id="background"
                      type="color"
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      className="w-12 h-10 rounded border border-gray-300 cursor-pointer"
                    />
                    <Input
                      type="text"
                      value={backgroundColor}
                      onChange={(e) => setBackgroundColor(e.target.value)}
                      className="flex-1 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Logo Upload */}
              <div className="space-y-2">
                <Label>Logo (Optional)</Label>
                <div className="space-y-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".png,.jpg,.jpeg"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Logo (PNG/JPG, max 1MB)
                  </Button>
                  
                  {logoPreview && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <img
                        src={logoPreview}
                        alt="Logo preview"
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          Logo uploaded
                        </p>
                        <p className="text-xs text-gray-500">
                          Will be placed in QR center
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={removeLogo}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        Remove
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Preview and Download */}
          <Card>
            <CardHeader>
              <CardTitle>Preview & Download</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-6">
              {/* QR Code Display */}
              <div className="flex justify-center">
                <div className="p-4 bg-white rounded-lg shadow-sm border">
                  {qrCodeUrl ? (
                    <img
                      src={qrCodeUrl}
                      alt="Generated QR Code"
                      className="max-w-full h-auto"
                      style={{ maxWidth: '300px', maxHeight: '300px' }}
                    />
                  ) : (
                    <div className="w-64 h-64 bg-gray-100 rounded flex items-center justify-center">
                      <p className="text-gray-500">QR Code will appear here</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Download Button */}
              <Button
                onClick={downloadQRCode}
                disabled={!qrCodeUrl}
                className="w-full"
                size="lg"
              >
                <Download className="w-4 h-4 mr-2" />
                Download PNG
              </Button>

              {/* Hidden Canvas */}
              <canvas
                ref={canvasRef}
                style={{ display: 'none' }}
              />
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card className="mt-8">
          <CardContent className="pt-6">
            <h3 className="text-lg font-semibold mb-3">How to use:</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="flex gap-3">
                <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">1</div>
                <p><strong>Enter your content:</strong> Add text, URL, or any data you want to encode</p>
              </div>
              <div className="flex gap-3">
                <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">2</div>
                <p><strong>Customize colors:</strong> Choose foreground and background colors that match your brand</p>
              </div>
              <div className="flex gap-3">
                <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">3</div>
                <p><strong>Add logo (optional):</strong> Upload your logo to make the QR code uniquely yours</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}