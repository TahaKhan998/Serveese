import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openaiApiKey = process.env.OPENAI_API_KEY;

const openai = new OpenAI(); 

export async function POST(request: NextRequest) {
  if (!openaiApiKey) {
     return NextResponse.json({ error: 'Server configuration error: OpenAI API key not set.' }, { status: 500 });
  }

  try {
    const body = await request.json();
    const text = body.text;
    const voice = body.voice || 'nova'; 
    const responseFormat = body.response_format || 'opus'; 

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Invalid input: "text" field is required and must be a string.' }, { status: 400 });
    }


    const ttsResponse = await openai.audio.speech.create({
      model: "gpt-4o-mini-tts",
      voice: voice,
      input: text,
      response_format: responseFormat,
      instructions: "Please generate a natural-sounding and friendly speech from the provided text.",
    });
    

    if (!ttsResponse.ok) {
        let errorDetails = `OpenAI API returned status ${ttsResponse.status}`;
        try {
            const errorBody = await ttsResponse.json(); 
            errorDetails += `: ${JSON.stringify(errorBody)}`;
        } catch (e) {
        }
        console.error("OpenAI TTS Error Response:", errorDetails);
        return NextResponse.json({ error: `Failed to generate speech: ${errorDetails}` }, { status: ttsResponse.status });
    }

    const audioArrayBuffer = await ttsResponse.arrayBuffer();

    const audioBuffer = Buffer.from(audioArrayBuffer);


    let contentType = 'audio/mpeg'; 
    switch(responseFormat) {
        case 'opus': contentType = 'audio/opus'; break;
        case 'aac': contentType = 'audio/aac'; break;
        case 'flac': contentType = 'audio/flac'; break;
        case 'wav': contentType = 'audio/wav'; break; 
        case 'pcm': contentType = 'audio/L16; rate=24000; channels=1'; break; 
    }

    const response = new NextResponse(audioBuffer, {
        status: 200,
        headers: {
            'Content-Type': contentType,
            'Content-Length': audioBuffer.length.toString(),
        },
    });

    return response;

  } catch (error: any) {
    console.error("OpenAI TTS Endpoint Error:", error);
    let errorMessage = 'Failed to generate speech due to an unexpected server error.';
     if (error.message) {
        errorMessage += ` Details: ${error.message}`;
     }
     if (error.status === 401) {
        errorMessage += " (Check your OpenAI API Key)";
     }
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function GET() {
    return NextResponse.json({ message: 'Method GET Not Allowed. Use POST with {"text": "your text"}.' }, { status: 405 });
}