export const SHARED_WORKSPACE_ID = 'shared-exam-prep';

export const ALLOWED_EMAILS = [
  'oyeladeraphael@gmail.com',
  'sherifatallimod@gmail.com',
] as const;

export function normalizeEmail(email: string | null | undefined): string {
  return (email ?? '').trim().toLowerCase();
}

export function isAllowedEmail(email: string | null | undefined): boolean {
  const normalized = normalizeEmail(email);
  if (!normalized) return false;
  return (ALLOWED_EMAILS as readonly string[]).includes(normalized);
}
