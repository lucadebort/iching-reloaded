import { validateNotes, validateHexagramNumber, validateLines, validateReadingId, sanitizeNotes, validateUsername } from '../validation';

describe('validation', () => {
  describe('validateNotes', () => {
    it('should accept valid notes', () => {
      const result = validateNotes('This is a valid note');
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it('should accept empty notes', () => {
      const result = validateNotes('');
      expect(result.isValid).toBe(true);
    });

    it('should reject notes exceeding max length', () => {
      const longNote = 'a'.repeat(10001);
      const result = validateNotes(longNote);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('10,000');
    });

    it('should reject notes with script tags', () => {
      const result = validateNotes('<script>alert("xss")</script>');
      expect(result.isValid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject notes with javascript: protocol', () => {
      const result = validateNotes('javascript:alert("xss")');
      expect(result.isValid).toBe(false);
    });

    it('should reject notes with event handlers', () => {
      const result = validateNotes('<div onclick="alert(1)">');
      expect(result.isValid).toBe(false);
    });
  });

  describe('sanitizeNotes', () => {
    it('should remove script tags', () => {
      const result = sanitizeNotes('Hello <script>alert("xss")</script> World');
      expect(result).toBe('Hello  World');
      expect(result).not.toContain('<script>');
    });

    it('should remove event handlers', () => {
      const result = sanitizeNotes('<div onclick="alert(1)">Click</div>');
      expect(result).not.toContain('onclick=');
    });

    it('should remove javascript: protocol', () => {
      const result = sanitizeNotes('Link: javascript:alert("xss")');
      expect(result).not.toContain('javascript:');
    });

    it('should preserve valid content', () => {
      const valid = 'This is valid content with <strong>HTML</strong>';
      const result = sanitizeNotes(valid);
      expect(result).toContain('This is valid content');
    });
  });

  describe('validateHexagramNumber', () => {
    it('should accept valid hexagram numbers', () => {
      expect(validateHexagramNumber(1).isValid).toBe(true);
      expect(validateHexagramNumber(64).isValid).toBe(true);
      expect(validateHexagramNumber(32).isValid).toBe(true);
    });

    it('should reject numbers less than 1', () => {
      const result = validateHexagramNumber(0);
      expect(result.isValid).toBe(false);
    });

    it('should reject numbers greater than 64', () => {
      const result = validateHexagramNumber(65);
      expect(result.isValid).toBe(false);
    });

    it('should reject non-integers', () => {
      const result = validateHexagramNumber(1.5);
      expect(result.isValid).toBe(false);
    });
  });

  describe('validateLines', () => {
    it('should accept valid line arrays', () => {
      const lines = [6, 7, 8, 9, 7, 8];
      expect(validateLines(lines).isValid).toBe(true);
    });

    it('should reject arrays with wrong length', () => {
      expect(validateLines([6, 7, 8]).isValid).toBe(false);
      expect(validateLines([6, 7, 8, 9, 7, 8, 9]).isValid).toBe(false);
    });

    it('should reject invalid line values', () => {
      const result = validateLines([1, 2, 3, 4, 5, 6]);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('6, 7, 8, or 9');
    });

    it('should accept all valid line values', () => {
      expect(validateLines([6, 7, 8, 9, 6, 7]).isValid).toBe(true);
    });
  });

  describe('validateReadingId', () => {
    it('should accept valid reading IDs', () => {
      expect(validateReadingId('1234567890').isValid).toBe(true);
      expect(validateReadingId('reading-123').isValid).toBe(true);
      expect(validateReadingId('reading_123').isValid).toBe(true);
    });

    it('should reject empty IDs', () => {
      expect(validateReadingId('').isValid).toBe(false);
    });

    it('should reject IDs with invalid characters', () => {
      expect(validateReadingId('reading@123').isValid).toBe(false);
      expect(validateReadingId('reading 123').isValid).toBe(false);
    });

    it('should reject IDs that are too long', () => {
      const longId = 'a'.repeat(101);
      expect(validateReadingId(longId).isValid).toBe(false);
    });
  });

  describe('validateUsername', () => {
    it('should accept valid usernames', () => {
      expect(validateUsername('alice').isValid).toBe(true);
      expect(validateUsername('Bob123').isValid).toBe(true);
      expect(validateUsername('user_name').isValid).toBe(true);
      expect(validateUsername('abc').isValid).toBe(true); // min length
      expect(validateUsername('a'.repeat(20)).isValid).toBe(true); // max length
    });

    it('should reject empty or too short usernames', () => {
      expect(validateUsername('').isValid).toBe(false);
      expect(validateUsername('ab').isValid).toBe(false);
    });

    it('should reject usernames exceeding 20 characters', () => {
      expect(validateUsername('a'.repeat(21)).isValid).toBe(false);
    });

    it('should reject usernames not starting with a letter', () => {
      expect(validateUsername('1user').isValid).toBe(false);
      expect(validateUsername('_user').isValid).toBe(false);
      expect(validateUsername('9abc').isValid).toBe(false);
    });

    it('should reject usernames with invalid characters', () => {
      expect(validateUsername('user-name').isValid).toBe(false);
      expect(validateUsername('user.name').isValid).toBe(false);
      expect(validateUsername('user name').isValid).toBe(false);
      expect(validateUsername('user@name').isValid).toBe(false);
    });

    it('should allow underscores after first letter', () => {
      expect(validateUsername('a_b_c').isValid).toBe(true);
      expect(validateUsername('test_123').isValid).toBe(true);
    });
  });
});

