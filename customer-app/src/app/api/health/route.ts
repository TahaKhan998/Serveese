import { NextResponse } from 'next/server';

export async function GET() {
  try {
    return NextResponse.json({ status: 'ok', timestamp: Date.now() });
  } catch (error) {
    console.error("Customer App Health check failed:", error);
    return NextResponse.json(
        { status: 'error', message: (error instanceof Error) ? error.message : 'Customer App health check error' },
        { status: 503 }
    );
  }
}