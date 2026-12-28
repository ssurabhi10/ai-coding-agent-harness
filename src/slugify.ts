/**
 * Convert a display string into a URL-safe slug.
 *
 * - Transliterates accented characters to ASCII (NFKD + strip combining marks)
 * - Lowercases
 * - Collapses any run of non-alphanumeric characters into a single hyphen
 * - Strips leading/trailing hyphens
 *
 * Returns "" for empty or symbol-only input (including non-Latin scripts,
 * which have no ASCII representation).
 * Throws TypeError for non-string input and RangeError for input longer
 * than MAX_INPUT_LENGTH (all input is untrusted; bounds are validated).
 */
export const MAX_INPUT_LENGTH = 512;

export function slugify(input: string): string {
  if (typeof input !== "string") {
    throw new TypeError(
      `slugify: expected a string, received ${input === null ? "null" : typeof input}`,
    );
  }
  if (input.length > MAX_INPUT_LENGTH) {
    throw new RangeError(
      `slugify: input length ${input.length} exceeds maximum ${MAX_INPUT_LENGTH}`,
    );
  }
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // combining diacritical marks
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
