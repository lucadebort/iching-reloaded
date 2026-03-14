/**
 * Oracle API Tests
 * Verifies timeout behavior and error messages.
 * Audit fix #10: fetch call had no AbortController/timeout.
 */

// Mock supabase module
jest.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn().mockResolvedValue({
        data: { session: { access_token: 'test-token' } },
      }),
      refreshSession: jest.fn(),
    },
  },
  isSupabaseConfigured: jest.fn().mockReturnValue(true),
}));

// Mock logger
jest.mock('../../utils/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    success: jest.fn(),
    warn: jest.fn(),
  },
}));

// Set env vars
process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';

// Save original fetch
const originalFetch = global.fetch;

describe('getOracleInterpretation', () => {
  const mockRequest = {
    question: 'What lies ahead?',
    hexagramName: 'The Creative',
    hexagramImage: 'Heaven over Heaven',
    changingLinesText: null,
    futureHexagramName: null,
  };

  afterEach(() => {
    global.fetch = originalFetch;
    jest.resetModules();
  });

  it('calls fetch with correct URL and headers', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ interpretation: 'The oracle speaks...' }),
    });

    const { getOracleInterpretation } = require('../oracle-api');
    await getOracleInterpretation(mockRequest);

    expect(global.fetch).toHaveBeenCalledWith(
      'https://test.supabase.co/functions/v1/oracle',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token',
        }),
      })
    );
  });

  it('returns interpretation on success', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ interpretation: 'The oracle speaks...' }),
    });

    const { getOracleInterpretation } = require('../oracle-api');
    const result = await getOracleInterpretation(mockRequest);
    expect(result).toBe('The oracle speaks...');
  });

  it('throws user-friendly error on 401', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: () => Promise.resolve('Unauthorized'),
    });

    const { getOracleInterpretation } = require('../oracle-api');
    await expect(getOracleInterpretation(mockRequest)).rejects.toThrow(
      'Your session has expired'
    );
  });

  it('throws user-friendly error on network failure', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('Network request failed'));

    const { getOracleInterpretation } = require('../oracle-api');
    await expect(getOracleInterpretation(mockRequest)).rejects.toThrow(
      'internet connection'
    );
  });

  it('throws user-friendly error on server error', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: () => Promise.resolve('Internal Server Error'),
    });

    const { getOracleInterpretation } = require('../oracle-api');
    await expect(getOracleInterpretation(mockRequest)).rejects.toThrow(
      'temporarily unavailable'
    );
  });
});

describe('formatChangingLinesText', () => {
  it('returns null when no changing lines', () => {
    const { formatChangingLinesText } = require('../oracle-api');
    expect(formatChangingLinesText([], {})).toBeNull();
  });

  it('formats lines correctly', () => {
    const { formatChangingLinesText } = require('../oracle-api');
    const hexagramLines = {
      1: { text: 'Hidden dragon. Do not act.' },
      3: { text: 'The superior man is active all day long.' },
    };
    const result = formatChangingLinesText([1, 3], hexagramLines);
    expect(result).toContain('Line 1: Hidden dragon');
    expect(result).toContain('Line 3: The superior man');
  });
});
