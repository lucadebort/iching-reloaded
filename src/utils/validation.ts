/**
 * Input Validation Utilities
 * Provides validation functions for user inputs
 */

import i18n from '../i18n';

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validate reading notes
 * - Max length: 10,000 characters
 * - Allows empty string
 * - Sanitizes potentially dangerous characters
 */
export function validateNotes(notes: string): ValidationResult {
  const maxLength = 10000;
  
  if (notes.length > maxLength) {
    return {
      isValid: false,
      error: i18n.t('errors.notesTooLong', { max: maxLength.toLocaleString() }),
    };
  }

  // Check for potentially dangerous patterns (basic XSS prevention)
  const dangerousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+\s*=/i, // onclick=, onerror=, etc.
  ];

  for (const pattern of dangerousPatterns) {
    if (pattern.test(notes)) {
      return {
        isValid: false,
        error: i18n.t('errors.notesInvalidChars'),
      };
    }
  }

  return { isValid: true };
}

/**
 * Sanitize notes by removing dangerous characters
 */
export function sanitizeNotes(notes: string): string {
  // Remove script tags and event handlers
  return notes
    .replace(/<script[^>]*>.*?<\/script>/gi, '')
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
    .replace(/javascript:/gi, '')
    .trim();
}

/**
 * Validate hexagram number
 */
export function validateHexagramNumber(num: number): ValidationResult {
  if (!Number.isInteger(num)) {
    return {
      isValid: false,
      error: i18n.t('errors.hexagramMustBeInteger'),
    };
  }

  if (num < 1 || num > 64) {
    return {
      isValid: false,
      error: i18n.t('errors.hexagramOutOfRange'),
    };
  }

  return { isValid: true };
}

/**
 * Validate line values
 */
export function validateLines(lines: number[]): ValidationResult {
  if (lines.length !== 6) {
    return {
      isValid: false,
      error: i18n.t('errors.mustHaveSixLines'),
    };
  }

  const validValues = [6, 7, 8, 9];
  for (const line of lines) {
    if (!validValues.includes(line)) {
      return {
        isValid: false,
        error: i18n.t('errors.invalidLineValue', { value: line }),
      };
    }
  }

  return { isValid: true };
}

/**
 * Validate username
 * - 3-20 characters
 * - Must start with a letter
 * - Only letters, numbers, and underscores
 */
export function validateUsername(username: string): ValidationResult {
  if (!username || username.length < 3) {
    return {
      isValid: false,
      error: i18n.t('errors.usernameMinLength'),
    };
  }

  if (username.length > 20) {
    return {
      isValid: false,
      error: i18n.t('errors.usernameMaxLength'),
    };
  }

  if (!/^[a-zA-Z]/.test(username)) {
    return {
      isValid: false,
      error: i18n.t('errors.usernameMustStartLetter'),
    };
  }

  if (!/^[a-zA-Z][a-zA-Z0-9_]*$/.test(username)) {
    return {
      isValid: false,
      error: i18n.t('errors.usernameInvalidChars'),
    };
  }

  return { isValid: true };
}

/**
 * Validate reading ID
 */
export function validateReadingId(id: string): ValidationResult {
  if (!id || typeof id !== 'string') {
    return {
      isValid: false,
      error: i18n.t('errors.readingIdRequired'),
    };
  }

  if (id.length > 100) {
    return {
      isValid: false,
      error: i18n.t('errors.readingIdTooLong'),
    };
  }

  // Only allow alphanumeric and basic characters
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) {
    return {
      isValid: false,
      error: i18n.t('errors.readingIdInvalidChars'),
    };
  }

  return { isValid: true };
}

