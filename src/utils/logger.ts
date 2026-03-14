/**
 * Logger Utility
 * Provides structured logging with development/production modes
 * Only logs in development, errors always logged
 */

const isDevelopment = __DEV__;

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

class Logger {
  private shouldLog(level: LogLevel): boolean {
    // Always log errors, even in production
    if (level === 'error') return true;
    // Only log debug/info/warn in development
    return isDevelopment;
  }

  debug(...args: any[]): void {
    if (this.shouldLog('debug')) {
      console.log('[DEBUG]', ...args);
    }
  }

  info(...args: any[]): void {
    if (this.shouldLog('info')) {
      console.log('[INFO]', ...args);
    }
  }

  warn(...args: any[]): void {
    if (this.shouldLog('warn')) {
      console.warn('[WARN]', ...args);
    }
  }

  error(...args: any[]): void {
    // Always log errors
    console.error('[ERROR]', ...args);
  }

  // Convenience methods for common patterns
  success(message: string, ...args: any[]): void {
    if (this.shouldLog('info')) {
      console.log('✅', message, ...args);
    }
  }

  fail(message: string, ...args: any[]): void {
    console.error('❌', message, ...args);
  }
}

export const logger = new Logger();

