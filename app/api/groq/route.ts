import Groq from 'groq-sdk';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { messages, systemPrompt } = await request.json();

    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'system',
          content: systemPrompt ||
            'You are an expert AI Data Scientist agent for NexusML platform. You assist with machine learning, data analysis, feature engineering, model evaluation, and MLOps. Be precise, technical, and actionable. Use markdown formatting.',
        },
        ...messages,
      ],
      max_tokens: 1024,
      temperature: 0.7,
    });

    return NextResponse.json({
      message: completion.choices[0].message.content,
    });
  } catch (error: any) {
    console.error('Groq API error:', error);
    return NextResponse.json(
      { message: 'AI agent temporarily unavailable. Please add your GROQ_API_KEY to .env.local', error: error.message },
      { status: 200 }
    );
  }
}
