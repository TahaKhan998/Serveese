import { NextRequest, NextResponse } from 'next/server';
import * as googleTTS from 'google-tts-api';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const text = body.text;

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Invalid input: "text" field is required and must be a string.' }, { status: 400 });
    }


    const lang = 'en';
    const slow = false;

    const audioBase64Segments = await googleTTS.getAllAudioBase64(text, {
        lang: lang,
        slow: slow,
        host: 'https://translate.google.com',
        timeout: 10000,
        splitPunct: ',.?!:',
    });

    const combinedBase64 = audioBase64Segments.map(segment => segment.base64).join('');
    const audioBuffer = Buffer.from(combinedBase64, 'base64');



    const response = new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.length.toString(),
      },
    });

    return response;

  } catch (error: any) {
    console.error("TTS Generation Error:", error);
    let errorMessage = 'Failed to generate speech.';
    if (error.message) {
        errorMessage += ` Details: ${error.message}`;
    }
     if (error instanceof RangeError) {
        errorMessage += ` (Likely text length issue with the TTS service)`;
     }
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function GET() {
    return NextResponse.json({ message: 'Method GET Not Allowed. Use POST with {"text": "your text"}.' }, { status: 405 });
}