import { NextRequest, NextResponse } from 'next/server';
import { getGeminiClient, STUDY_MODEL } from '@/lib/gemini';
import { parseUploadedDocument } from '@/lib/documentParser';
import { clampStr, LIMITS } from '@/lib/validation';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB

const MATERIAL_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Concise descriptive title for this study material.' },
    suggestedCourseTitle: {
      type: 'string',
      description: 'Official course title if explicitly stated in the document, otherwise empty string.',
    },
    summaryMarkdown: {
      type: 'string',
      description:
        'Well-structured exam study guide in Markdown with headings, core definitions, theories/models, comparisons, and quick revision takeaways.',
    },
    keyPoints: {
      type: 'array',
      items: { type: 'string' },
      description: 'Between 5 and 15 concise high-yield topics or exam concepts from the material.',
    },
    extractedPreview: {
      type: 'string',
      description: 'Clean plain-text excerpt of the core material content if input was PDF/image, otherwise empty string.',
    },
    flashcards: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          front: { type: 'string', description: 'Focused question, term, or prompt.' },
          back: { type: 'string', description: 'Clear, accurate, concise answer.' },
          topic: { type: 'string', description: 'Short topic label.' },
        },
        required: ['front', 'back', 'topic'],
      },
      description: 'Between 6 and 16 high-yield flashcards grounded strictly in the material.',
    },
  },
  required: ['title', 'suggestedCourseTitle', 'summaryMarkdown', 'keyPoints', 'extractedPreview', 'flashcards'],
};

function mapAiError(error: unknown): { message: string; status: number } {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      message: 'AI processing quota was temporarily reached. Please wait a moment and try again.',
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
  return { message: raw || 'Unable to process this course material.', status: 500 };
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const courseCode = clampStr(formData.get('courseCode'), LIMITS.courseCodeMax);
    const courseTitle = clampStr(formData.get('courseTitle'), LIMITS.courseTitleMax);
    const customTitle = clampStr(formData.get('title'), LIMITS.materialTitleMax);
    const rawText = clampStr(formData.get('rawText'), 150000);
    const fileEntry = formData.get('file');

    if (!courseCode) {
      return NextResponse.json({ error: 'Course code is required.' }, { status: 400 });
    }

    let fileName = `${courseCode}-notes.md`;
    let fileType: 'pdf' | 'docx' | 'doc' | 'txt' | 'md' | 'notes' = 'notes';
    let fileSizeBytes = Buffer.byteLength(rawText, 'utf8');
    let parsedText = rawText;
    let isBinary = false;
    let binaryMime = '';
    let binaryBase64 = '';

    if (fileEntry && fileEntry instanceof File && fileEntry.size > 0) {
      if (fileEntry.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: 'File is too large. Please upload a file under 15 MB.' },
          { status: 400 }
        );
      }
      fileName = clampStr(fileEntry.name, LIMITS.fileNameMax) || fileName;
      fileSizeBytes = fileEntry.size;
      const arrayBuf = await fileEntry.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);
      const parsed = await parseUploadedDocument(buffer, fileName, fileEntry.type);
      fileType = parsed.fileType === 'image' ? 'notes' : parsed.fileType;
      parsedText = parsed.extractedText;
      isBinary = parsed.isBinaryForGemini;
      binaryMime = parsed.mimeType;
      binaryBase64 = parsed.base64Data || '';
    } else if (!rawText) {
      return NextResponse.json(
        { error: 'Please upload a course material file or paste study notes.' },
        { status: 400 }
      );
    }

    const ai = getGeminiClient();

    const promptText = [
      `Course: ${courseCode}${courseTitle ? ` — ${courseTitle}` : ''}`,
      customTitle ? `Preferred material title: ${customTitle}` : '',
      `Source file: ${fileName}`,
      '',
      'Analyze this course material strictly based on its contents.',
      'Produce:',
      '1. A clear, descriptive title for the material.',
      '2. suggestedCourseTitle ONLY if the official course title appears in the document (otherwise "").',
      '3. summaryMarkdown: an organized, thorough, exam-ready study guide in clean Markdown (use ## headings, bullet points, bold key terms, definitions, and a brief Quick Recall section at the end). Avoid fluff.',
      '4. keyPoints: 5 to 15 concise syllabus/exam concepts.',
      '5. extractedPreview: if this is a PDF or image, include up to 12,000 characters of clean readable source text so the student can read it directly; if text was already provided, return "".',
      '6. flashcards: 6 to 16 crisp Q&A flashcards covering the most testable facts, concepts, theorists, and distinctions.',
      isBinary ? '' : `\n--- COURSE MATERIAL CONTENT ---\n${parsedText.slice(0, 90000)}`,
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
        'You are an academic study-guide formatter helping a university student prepare for exams. Stick faithfully to the uploaded course material and never invent unsupported facts. Return strictly valid JSON matching the schema.',
      input,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: MATERIAL_SCHEMA,
      },
    });

    const jsonText = interaction.output_text?.trim();
    if (!jsonText) {
      throw new Error('The AI service returned an empty response while processing this file.');
    }

    const result = JSON.parse(jsonText) as {
      title?: string;
      suggestedCourseTitle?: string;
      summaryMarkdown?: string;
      keyPoints?: string[];
      extractedPreview?: string;
      flashcards?: { front?: string; back?: string; topic?: string }[];
    };

    const safeKeyPoints = (Array.isArray(result.keyPoints) ? result.keyPoints : [])
      .map((p) => clampStr(p, LIMITS.keyPointMax))
      .filter(Boolean)
      .slice(0, LIMITS.keyPointsMax);

    const safeFlashcards = (Array.isArray(result.flashcards) ? result.flashcards : [])
      .map((c, idx) => ({
        id: `c${idx + 1}`,
        front: clampStr(c.front, LIMITS.cardFrontMax),
        back: clampStr(c.back, LIMITS.cardBackMax),
        topic: clampStr(c.topic || 'Core concept', 80),
      }))
      .filter((c) => c.front && c.back)
      .slice(0, LIMITS.flashcardsMax);

    const excerptText = clampStr(
      parsedText || result.extractedPreview || '',
      LIMITS.excerptTextMax
    );

    return NextResponse.json({
      title:
        customTitle ||
        clampStr(result.title, LIMITS.materialTitleMax) ||
        fileName.replace(/\.[^/.]+$/, ''),
      suggestedCourseTitle: clampStr(result.suggestedCourseTitle, LIMITS.courseTitleMax),
      fileName,
      fileType,
      fileSizeBytes,
      summaryMarkdown: clampStr(result.summaryMarkdown, LIMITS.summaryMarkdownMax),
      keyPoints: safeKeyPoints,
      excerptText,
      flashcards: safeFlashcards,
    });
  } catch (error) {
    const mapped = mapAiError(error);
    return NextResponse.json({ error: mapped.message }, { status: mapped.status });
  }
}
