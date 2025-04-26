import { NextResponse } from 'next/server';

export async function GET() {
  try {
    return NextResponse.json({ status: 'ok', timestamp: Date.now() });
  } catch (error) {
    console.error("Management App health check failed:", error);
    return NextResponse.json(
        { status: 'error', message: (error instanceof Error) ? error.message : 'Management App health check error' },
        { status: 503 }
    );
  }
}