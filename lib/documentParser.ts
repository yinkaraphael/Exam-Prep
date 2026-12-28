import mammoth from 'mammoth';
import type { MaterialFileType } from './timetable';

export interface ParsedDocumentResult {
  fileType: MaterialFileType | 'image';
  mimeType: string;
  extractedText: string;
  isBinaryForGemini: boolean;
  base64Data?: string;
}

const IMAGE_MIME_MAP: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

function getExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  if (idx === -1) return '';
  return fileName.slice(idx + 1).toLowerCase();
}

/**
 * Best-effort extraction of readable text runs from legacy binary Word .doc files.
 * Works for many Word 97-2003 documents without external native binaries.
 */
function extractLegacyDocText(buffer: Buffer): string {
  // Attempt UTF-16LE scan first (common in modern .doc files)
  const utf16 = buffer.toString('utf16le');
  const utf16Matches = utf16.match(/[A-Za-z0-9][A-Za-z0-9\s.,;:'"?!()\-\/\&\%\n\r]{18,}/g) ?? [];
  const utf16Clean = utf16Matches
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => !/^(Root Entry|WordDocument|SummaryInformation|Microsoft Word|Normal\.dot)/i.test(s))
    .join('\n');

  // Fallback / supplement with ASCII / latin1 scan
  const latin = buffer.toString('latin1');
  const latinMatches = latin.match(/[A-Za-z0-9][A-Za-z0-9\s.,;:'"?!()\-\/\&\%]{18,}/g) ?? [];
  const latinClean = latinMatches
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => {
      const alphaCount = (s.match(/[A-Za-z]/g) ?? []).length;
      return alphaCount / s.length > 0.55;
    })
    .filter((s) => !/^(Root Entry|WordDocument|SummaryInformation|DocumentSummaryInformation|CompObj|Microsoft Word|MSWordDoc|bjbj)/i.test(s))
    .join('\n');

  const combined = utf16Clean.length >= latinClean.length ? utf16Clean : latinClean;
  return combined.slice(0, 120000).trim();
}

export async function parseUploadedDocument(
  buffer: Buffer,
  fileName: string,
  declaredMime?: string
): Promise<ParsedDocumentResult> {
  const ext = getExtension(fileName);
  const mime = (declaredMime || '').toLowerCase();

  if (ext === 'pdf' || mime === 'application/pdf') {
    return {
      fileType: 'pdf',
      mimeType: 'application/pdf',
      extractedText: '',
      isBinaryForGemini: true,
      base64Data: buffer.toString('base64'),
    };
  }

  if (ext in IMAGE_MIME_MAP || mime.startsWith('image/')) {
    const resolvedMime = IMAGE_MIME_MAP[ext] || mime || 'image/png';
    return {
      fileType: 'image',
      mimeType: resolvedMime,
      extractedText: '',
      isBinaryForGemini: true,
      base64Data: buffer.toString('base64'),
    };
  }

  if (
    ext === 'docx' ||
    mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    if (!text) {
      throw new Error('Could not find readable text in this .docx file. Please check that it is not empty or password-protected.');
    }
    return {
      fileType: 'docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      extractedText: text.slice(0, 150000),
      isBinaryForGemini: false,
    };
  }

  if (ext === 'doc' || mime === 'application/msword') {
    const text = extractLegacyDocText(buffer);
    if (text.length < 40) {
      throw new Error(
        'This legacy .doc file appears to use a compressed or binary format that could not be fully read. Please re-save it as .docx, .pdf, or .txt and upload again.'
      );
    }
    return {
      fileType: 'doc',
      mimeType: 'application/msword',
      extractedText: text,
      isBinaryForGemini: false,
    };
  }

  // Plain text / Markdown / RTF fallback
  const text = buffer
    .toString('utf8')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!text) {
    throw new Error('The uploaded file appears to be empty.');
  }

  return {
    fileType: ext === 'md' ? 'md' : 'txt',
    mimeType: ext === 'md' ? 'text/markdown' : 'text/plain',
    extractedText: text.slice(0, 150000),
    isBinaryForGemini: false,
  };
}
