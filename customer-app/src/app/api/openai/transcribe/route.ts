import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

export async function POST(request: NextRequest) {
    const openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
    });

    if (!process.env.OPENAI_API_KEY) {
        console.error("OPENAI_API_KEY is not set.");
        return NextResponse.json({ error: "Server configuration error: API key missing." }, { status: 500 });
    }

    try {
        const formData = await request.formData();
        const file = formData.get('file') as File | null;

        if (!file) {
            return NextResponse.json({ error: "No audio file found in request." }, { status: 400 });
        }

        const transcription = await openai.audio.transcriptions.create({
            file: file, 
            model: "whisper-1",
            language: "en",
        });

        return NextResponse.json({ transcript: transcription.text });

    } catch (error: any) {
        console.error("Error calling OpenAI Transcription API:", error);

        let errorMessage = "Failed to transcribe audio.";
        let statusCode = 500;

        if (error.response) {
            console.error("OpenAI API Error Status:", error.response.status);
            console.error("OpenAI API Error Data:", error.response.data);
            errorMessage = error.response.data?.error?.message || errorMessage;
            statusCode = error.response.status || statusCode;
        } else if (error.message) {
             errorMessage = error.message;
        }

        return NextResponse.json({ error: errorMessage }, { status: statusCode });
    }
}