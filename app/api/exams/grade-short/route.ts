import { NextRequest, NextResponse } from 'next/server';
import { getGeminiClient, STUDY_MODEL } from '@/lib/gemini';
import { clampStr } from '@/lib/validation';

export const runtime = 'nodejs';
export const maxDuration = 30;

const GRADE_SCHEMA = {
  type: 'object',
  properties: {
    results: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          questionId: { type: 'string' },
          isCorrect: { type: 'boolean' },
          feedback: { type: 'string' },
        },
        required: ['questionId', 'isCorrect', 'feedback'],
      },
    },
  },
  required: ['results'],
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      items?: { questionId: string; prompt: string; expectedAnswer: string; studentAnswer: string }[];
    };

    const items = (Array.isArray(body.items) ? body.items : [])
      .slice(0, 40)
      .map((item) => ({
        questionId: clampStr(item.questionId, 64),
        prompt: clampStr(item.prompt, 1200),
        expectedAnswer: clampStr(item.expectedAnswer, 800),
        studentAnswer: clampStr(item.studentAnswer, 1200),
      }))
      .filter((item) => item.questionId && item.prompt);

    if (items.length === 0) {
      return NextResponse.json({ results: [] });
    }

    const ai = getGeminiClient();

    const interaction = await ai.interactions.create({
      model: STUDY_MODEL,
      system_instruction:
        'You are a fair university examiner grading short-answer mock exam responses. Mark isCorrect true if the student captures the core concept accurately even if paraphrased. Keep feedback concise (1-2 sentences).',
      input: JSON.stringify(items, null, 2),
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: GRADE_SCHEMA,
      },
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      throw new Error('Grading response was empty.');
    }
    const parsed = JSON.parse(jsonText) as {
      results?: { questionId: string; isCorrect: boolean; feedback: string }[];
    };
    return NextResponse.json({ results: parsed.results ?? [] });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unable to grade short answers.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
