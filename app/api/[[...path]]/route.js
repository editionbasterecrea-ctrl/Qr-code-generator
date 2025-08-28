import { NextResponse } from 'next/server';

// Simple health check endpoint
export async function GET(request) {
  return NextResponse.json({ 
    message: 'QR Code Generator API is running!',
    timestamp: new Date().toISOString()
  });
}

export async function POST(request) {
  return NextResponse.json({ 
    message: 'POST endpoint ready for future features',
    timestamp: new Date().toISOString()
  });
}