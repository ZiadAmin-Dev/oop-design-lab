/**
 * One home for the text guard every class reuses.
 * DRY applied where duplication was real (same rule, many callers) —
 * and nowhere else in this lab (see Lesson §2.4).
 */
export function requireNonBlankText(value: string, label: string): string {
  const clean = value.trim();

  if (clean.length === 0) {
    throw new Error(`${label} must not be blank.`);
  }

  return clean;
}

export function requireWholeNonNegative(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${label} must be a whole number >= 0.`);
  }
}
