export const sanitizeText = (value: string) =>
  value
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[\u0000-\u001F\u007F]/g, "");

export const sanitizeOptionalText = (value?: string | null) => {
  if (!value) {
    return null;
  }

  const sanitized = sanitizeText(value);
  return sanitized.length > 0 ? sanitized : null;
};
