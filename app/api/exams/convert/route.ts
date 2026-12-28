import { NextRequest, NextResponse } from 'next/server';
import { getGeminiClient, STUDY_MODEL } from '@/lib/gemini';
import { parseUploadedDocument } from '@/lib/documentParser';
import { clampInt, clampStr, LIMITS } from '@/lib/validation';
import type { QuestionType } from '@/lib/timetable';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MAX_FILE_BYTES = 15 * 1024 * 1024;

const MOCK_EXAM_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Clean mock exam title.' },
    instructions: { type: 'string', description: 'Brief student-facing instructions for sitting this mock exam.' },
    recommendedDurationMinutes: { type: 'integer', description: 'Recommended time limit in minutes (10-180).' },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            enum: ['mcq', 'true_false', 'short_answer'],
            description: 'Question format.',
          },
          prompt: { type: 'string', description: 'Clear question stem.' },
          options: {
            type: 'array',
            items: { type: 'string' },
            description:
              'For mcq: 3-5 clean answer options WITHOUT A./B./C. prefixes. For true_false: ["True", "False"]. For short_answer: [].',
          },
          correctAnswer: {
            type: 'string',
            description:
              'For mcq: exact matching text from options. For true_false: "True" or "False". For short_answer: concise expected model answer.',
          },
          explanation: {
            type: 'string',
            description: 'Clear explanation or marking guide explaining why the correct answer is right.',
          },
          topic: { type: 'string', description: 'Short topic label.' },
          points: { type: 'integer', description: 'Point value (default 1).' },
        },
        required: ['type', 'prompt', 'options', 'correctAnswer', 'explanation', 'topic', 'points'],
      },
    },
  },
  required: ['title', 'instructions', 'recommendedDurationMinutes', 'questions'],
};

function mapAiError(error: unknown): { message: string; status: number } {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      message: 'AI conversion quota was temporarily reached. Please wait a moment and try again.',
      status: 429,
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      message: 'Server AI key needs to be checked in Settings > Secrets.',
      status: 403,
    };
  }
  if (raw.includes('Server AI configuration is missing')) {
    return { message: raw, status: 500 };
  }
  return { message: raw || 'Unable to convert this document into a mock exam.', status: 500 };
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const courseCode = clampStr(formData.get('courseCode'), LIMITS.courseCodeMax);
    const courseTitle = clampStr(formData.get('courseTitle'), LIMITS.courseTitleMax);
    const customTitle = clampStr(formData.get('examTitle'), LIMITS.examTitleMax);
    const durationRaw = formData.get('durationMinutes');
    const maxQuestions = clampInt(formData.get('maxQuestions'), 1, LIMITS.questionsMax, 45);
    const materialContext = clampStr(formData.get('materialContext'), 12000);
    const rawText = clampStr(formData.get('rawText'), 150000);
    const fileEntry = formData.get('file');

    if (!courseCode) {
      return NextResponse.json({ error: 'Course code is required.' }, { status: 400 });
    }

    let sourceFileName = `${courseCode}-mock-exam.txt`;
    let parsedText = rawText;
    let isBinary = false;
    let binaryMime = '';
    let binaryBase64 = '';

    if (fileEntry && fileEntry instanceof File && fileEntry.size > 0) {
      if (fileEntry.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: 'File is too large. Please upload a document under 15 MB.' },
          { status: 400 }
        );
      }
      sourceFileName = clampStr(fileEntry.name, LIMITS.fileNameMax) || sourceFileName;
      const arrayBuf = await fileEntry.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);
      const parsed = await parseUploadedDocument(buffer, sourceFileName, fileEntry.type);
      parsedText = parsed.extractedText;
      isBinary = parsed.isBinaryForGemini;
      binaryMime = parsed.mimeType;
      binaryBase64 = parsed.base64Data || '';
    } else if (!rawText) {
      return NextResponse.json(
        { error: 'Please upload a .docx, .doc, .pdf, or .txt file (or paste exam questions).' },
        { status: 400 }
      );
    }

    const ai = getGeminiClient();

    const promptText = [
      `Course: ${courseCode}${courseTitle ? ` — ${courseTitle}` : ''}`,
      `Uploaded document: ${sourceFileName}`,
      customTitle ? `Preferred title: ${customTitle}` : '',
      `Maximum questions to include: ${maxQuestions}`,
      '',
      'Convert this uploaded document into a clean, accurate, interactive mock exam.',
      'Rules:',
      '- If the document ALREADY contains exam questions / MCQs / True-False / Short Answer / Essay questions, extract and preserve EVERY question faithfully (up to the max count), keeping the exact options and wording clean.',
      '- If the document contains an answer key (inline, asterisked, bolded, or at the end), match every correctAnswer exactly to that key.',
      '- If the document contains questions WITHOUT an answer key, solve each accurately using the provided course material context and subject knowledge.',
      '- If the document is instead plain lecture notes/handout with no pre-written questions, generate a balanced, realistic mock exam (primarily mcq plus a few true_false and short_answer) strictly from those notes.',
      '- For "mcq": strip leading labels like "A.", "B)", "1." from options so the UI can letter them cleanly. Ensure `correctAnswer` matches one of the strings in `options` EXACTLY character-for-character.',
      '- For "true_false": set `options` to ["True", "False"] and `correctAnswer` to "True" or "False".',
      '- For "short_answer": set `options` to [] and provide a crisp model answer in `correctAnswer`.',
      '- Always provide a clear, concise `explanation` for every question.',
      materialContext ? `\n--- OPTIONAL COURSE MATERIAL CONTEXT ---\n${materialContext}` : '',
      isBinary ? '' : `\n--- UPLOADED EXAM DOCUMENT CONTENT ---\n${parsedText.slice(0, 100000)}`,
    ]
      .filter(Boolean)
      .join('\n');

    const input = isBinary
      ? [
          {
            type: binaryMime === 'application/pdf' ? ('document' as const) : ('image' as const),
            mime_type: binaryMime,
            data: binaryBase64,
          },
          {
            type: 'text' as const,
            text: promptText,
          },
        ]
      : promptText;

    const interaction = await ai.interactions.create({
      model: STUDY_MODEL,
      system_instruction:
        'You are a careful academic exam converter. You turn uploaded university question banks, past papers, .doc/.docx files, and study notes into clean, accurately keyed interactive mock exams. Output strictly valid JSON matching the schema.',
      input,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: MOCK_EXAM_SCHEMA,
      },
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      throw new Error('The AI service returned an empty response while converting this document.');
    }

    const rawResult = JSON.parse(jsonText) as {
      title?: string;
      instructions?: string;
      recommendedDurationMinutes?: number;
      questions?: {
        type?: string;
        prompt?: string;
        options?: string[];
        correctAnswer?: string;
        explanation?: string;
        topic?: string;
        points?: number;
      }[];
    };

    const normalizedQuestions = (Array.isArray(rawResult.questions) ? rawResult.questions : [])
      .slice(0, LIMITS.questionsMax)
      .map((q, idx) => {
        const type: QuestionType =
          q.type === 'true_false' || q.type === 'short_answer' ? q.type : 'mcq';
        const prompt = clampStr(q.prompt, LIMITS.questionPromptMax);
        if (!prompt) return null;

        let options: string[] = [];
        let correctAnswer = clampStr(q.correctAnswer, LIMITS.questionAnswerMax);

        if (type === 'true_false') {
          options = ['True', 'False'];
          correctAnswer = /^false$/i.test(correctAnswer) ? 'False' : 'True';
        } else if (type === 'mcq') {
          options = (Array.isArray(q.options) ? q.options : [])
            .map((opt) => clampStr(opt.replace(/^[A-Ea-e][.)]\s+/, ''), LIMITS.questionOptionMax))
            .filter(Boolean)
            .slice(0, 6);
          if (options.length < 2) {
            // Convert malformed MCQ into short answer rather than dropping
            return {
              id: `q${idx + 1}`,
              type: 'short_answer' as QuestionType,
              prompt,
              options: [],
              correctAnswer: correctAnswer || 'Refer to explanation.',
              explanation: clampStr(q.explanation || 'Review the corresponding course notes.', LIMITS.questionExplanationMax),
              topic: clampStr(q.topic || 'General', 80),
              points: clampInt(q.points, 1, 20, 1),
            };
          }
          // Ensure correctAnswer matches one option exactly
          const exact = options.find((o) => o.toLowerCase() === correctAnswer.toLowerCase());
          if (exact) {
            correctAnswer = exact;
          } else {
            const letterMatch = correctAnswer.match(/^([A-F])[.)]?$/i);
            if (letterMatch) {
              const letterIdx = letterMatch[1].toUpperCase().charCodeAt(0) - 65;
              if (options[letterIdx]) {
                correctAnswer = options[letterIdx];
              } else {
                correctAnswer = options[0];
              }
            } else {
              const partial = options.find(
                (o) =>
                  o.toLowerCase().includes(correctAnswer.toLowerCase()) ||
                  correctAnswer.toLowerCase().includes(o.toLowerCase())
              );
              correctAnswer = partial || options[0];
            }
          }
        }

        return {
          id: `q${idx + 1}`,
          type,
          prompt,
          options,
          correctAnswer: correctAnswer || 'Refer to explanation.',
          explanation: clampStr(
            q.explanation || 'Review the corresponding topic in your course notes.',
            LIMITS.questionExplanationMax
          ),
          topic: clampStr(q.topic || 'General', 80),
          points: clampInt(q.points, 1, 20, 1),
        };
      })
      .filter((q): q is NonNullable<typeof q> => q !== null);

    if (normalizedQuestions.length === 0) {
      return NextResponse.json(
        { error: 'No valid questions could be extracted from this file. Please try a clearer document or paste the text directly.' },
        { status: 422 }
      );
    }

    const questionTypes = Array.from(
      new Set(normalizedQuestions.map((q) => q.type))
    ) as QuestionType[];

    const durationOverride =
      durationRaw !== null && String(durationRaw).trim() !== ''
        ? clampInt(durationRaw, LIMITS.durationMin, LIMITS.durationMax, 60)
        : clampInt(rawResult.recommendedDurationMinutes, LIMITS.durationMin, LIMITS.durationMax, Math.max(15, Math.min(150, normalizedQuestions.length * 2)));

    return NextResponse.json({
      title:
        customTitle ||
        clampStr(rawResult.title, LIMITS.examTitleMax) ||
        `${courseCode} Mock Exam`,
      sourceFileName,
      instructions: clampStr(
        rawResult.instructions ||
          `Answer all ${normalizedQuestions.length} questions carefully before the timer ends.`,
        LIMITS.instructionsMax
      ),
      durationMinutes: durationOverride,
      totalQuestions: normalizedQuestions.length,
      questionTypes,
      questions: normalizedQuestions,
    });
  } catch (error) {
    const mapped = mapAiError(error);
    return NextResponse.json({ error: mapped.message }, { status: mapped.status });
  }
}
