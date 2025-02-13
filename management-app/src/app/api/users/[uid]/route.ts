import { initAdmin } from '@/app/firebase/firebaseAdmin';
import { NextResponse, NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const uid = url.pathname.split('/').pop();  // Extract `uid` from the request URL

  if (!uid || typeof uid !== 'string') {
      return NextResponse.json({ error: "Invalid UID" });
  }

  try {
      const app = await initAdmin();
      const userRecord = await app.auth().getUser(uid);

      return NextResponse.json({
          uid: userRecord.uid,
          email: userRecord.email,
      });

  } catch (error) {
      console.error("Error fetching user by UID:", error);  // Detailed logging
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}