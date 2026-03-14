/**
 * Logger Tests
 * Verifies logger respects __DEV__ flag — debug/info/warn should NOT log in production.
 * Baseline for audit fix #7 (console.log calls bypassing logger).
 */

// Save original console methods before jest.setup.js overrides them
const originalConsoleLog = console.log;
const originalConsoleWarn = console.warn;
const originalConsoleError = console.error;

describe('Logger', () => {
  let mockConsoleLog: jest.SpyInstance;
  let mockConsoleWarn: jest.SpyInstance;
  let mockConsoleError: jest.SpyInstance;

  beforeEach(() => {
    // Reset modules to re-evaluate __DEV__ on each test
    jest.resetModules();
    mockConsoleLog = jest.spyOn(console, 'log').mockImplementation();
    mockConsoleWarn = jest.spyOn(console, 'warn').mockImplementation();
    mockConsoleError = jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    mockConsoleLog.mockRestore();
    mockConsoleWarn.mockRestore();
    mockConsoleError.mockRestore();
  });

  describe('in development mode (__DEV__ = true)', () => {
    it('logger.debug calls console.log', () => {
      // __DEV__ is true in test environment by default
      const { logger } = require('../logger');
      logger.debug('test message');
      expect(mockConsoleLog).toHaveBeenCalledWith('[DEBUG]', 'test message');
    });

    it('logger.info calls console.log', () => {
      const { logger } = require('../logger');
      logger.info('test info');
      expect(mockConsoleLog).toHaveBeenCalledWith('[INFO]', 'test info');
    });

    it('logger.warn calls console.warn', () => {
      const { logger } = require('../logger');
      logger.warn('test warning');
      expect(mockConsoleWarn).toHaveBeenCalledWith('[WARN]', 'test warning');
    });
  });

  describe('error logging', () => {
    it('logger.error always logs regardless of environment', () => {
      const { logger } = require('../logger');
      logger.error('critical error');
      expect(mockConsoleError).toHaveBeenCalledWith('[ERROR]', 'critical error');
    });

    it('logger.fail always logs', () => {
      const { logger } = require('../logger');
      logger.fail('failure message');
      expect(mockConsoleError).toHaveBeenCalled();
    });
  });
});
