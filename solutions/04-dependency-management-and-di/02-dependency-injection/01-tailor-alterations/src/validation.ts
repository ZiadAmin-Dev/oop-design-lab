/** One home for the text/number guards reused across this solution. */
export function requireNonBlankText(value: string, label: string): string {
  const clean = value.trim();

  if (clean.length === 0) {
    throw new Error(`${label} must not be blank.`);
  }

  return clean;
}

export function requirePositiveWhole(value: number, label: string): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new RangeError(`${label} must be a positive whole number.`);
  }
}

export function requireWholeNonNegative(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${label} must be a whole number >= 0.`);
  }
}
