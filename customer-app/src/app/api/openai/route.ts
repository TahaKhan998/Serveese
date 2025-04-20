import { NextResponse } from 'next/server';
import OpenAI from 'openai';

interface GenerateRequest {
  systemPrompt?: string;
  restaurantId?: string;
  menuString?: string;
  status?: string;
  customizations?: string;
  itemName?: string;
  realCustomizations?: string;
  matchedOrderItem?: string;
  expectedDeliveryTimeMessage?: string;
  userPrompt: string;
  tokens: number;
}

export async function POST(request: Request) {
   const openai = new OpenAI({
       apiKey: process.env.OPENAI_API_KEY,
    });

  const body: GenerateRequest = await request.json();

  if (!body.userPrompt) {
    return NextResponse.json({ error: "User prompt is required" }, { status: 400 });
  }

  const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [];

  if (body.systemPrompt) {
    messages.push({ role: "system", content: body.systemPrompt });
  }

  messages.push({ role: "user", content: body.userPrompt });

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini-2025-04-14",
      messages: messages,
      max_tokens: body.tokens,
      temperature: 0
    });

    return NextResponse.json({ result: response.choices[0]?.message?.content });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to generate response" }, { status: 500 });
  }
}