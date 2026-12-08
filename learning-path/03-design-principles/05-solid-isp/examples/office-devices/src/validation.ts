/** Shared text guard every device role reuses (one rule, one home). */
export function requireNonBlankText(value: string, label: string): string {
  const clean = value.trim();

  if (clean.length === 0) {
    throw new Error(`${label} must not be blank.`);
  }

  return clean;
}
