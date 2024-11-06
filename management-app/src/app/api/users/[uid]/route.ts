// server side user fetching, not using this for now, using client side fetching instead

import { initAdmin } from '@/app/firebase/firebaseAdmin';
import { NextResponse } from 'next/server';

export async function GET(
  { params }: { params: { uid: string } }
) {
  const { uid } = params;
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
      return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
