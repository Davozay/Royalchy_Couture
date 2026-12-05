// Shared strong-password policy: at least 8 characters with an uppercase
// letter, a lowercase letter, a number and a symbol.

export const PASSWORD_RULES = [
  { id: 'length', label: 'At least 8 characters', test: (pw) => pw.length >= 8 },
  { id: 'lower', label: 'One lowercase letter (a–z)', test: (pw) => /[a-z]/.test(pw) },
  { id: 'upper', label: 'One uppercase letter (A–Z)', test: (pw) => /[A-Z]/.test(pw) },
  { id: 'digit', label: 'One number (0–9)', test: (pw) => /\d/.test(pw) },
  { id: 'symbol', label: 'One symbol (!@#$…)', test: (pw) => /[^A-Za-z0-9]/.test(pw) },
];

/** Returns the list of rule labels the password does NOT meet (empty = strong). */
export function unmetRules(password) {
  const pw = password || '';
  return PASSWORD_RULES.filter((rule) => !rule.test(pw)).map((rule) => rule.label);
}

export function isStrongPassword(password) {
  return unmetRules(password).length === 0;
}
