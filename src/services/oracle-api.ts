/**
 * Oracle API Service
 * Calls the Supabase Edge Function for AI interpretations
 * Authenticated via the user's Supabase JWT
 */

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { logger } from '../utils/logger';
import i18n from '../i18n';

export interface OracleRequest {
  question: string;
  hexagramName: string;
  hexagramImage: string;
  changingLinesText: string | null;
  futureHexagramName: string | null;
  language?: string;
}

export interface OracleResponse {
  interpretation: string;
}

/** Create an error marked as user-facing so the catch block re-throws it */
class OracleError extends Error {
  readonly isOracleError = true;
}

/**
 * Get a valid access token, attempting refresh if the session is stale.
 * Returns null if no session can be obtained.
 */
async function getAccessToken(): Promise<string | null> {
  // Try existing session first
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    return session.access_token;
  }

  // Session missing or expired — try to refresh
  logger.info('Oracle: no session, attempting refresh...');
  const { data: { session: refreshed } } = await supabase.auth.refreshSession();
  if (refreshed?.access_token) {
    logger.info('Oracle: session refreshed successfully');
    return refreshed.access_token;
  }

  return null;
}

/**
 * Get AI interpretation from the Oracle
 * @throws Error with user-friendly message if the request fails
 */
export async function getOracleInterpretation(data: OracleRequest): Promise<string> {
  logger.info('Requesting Oracle interpretation...');

  try {
    if (!isSupabaseConfigured()) {
      throw new OracleError(i18n.t('errors.oracleRequiresConnection'));
    }

    const accessToken = await getAccessToken();
    if (!accessToken) {
      throw new OracleError(i18n.t('errors.oracleSignInRequired'));
    }

    const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
    const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);

    const response = await fetch(`${supabaseUrl}/functions/v1/oracle`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseAnonKey,
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ ...data, language: data.language || i18n.language }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      logger.error('Oracle function error:', response.status, errorText);

      if (response.status === 401) {
        throw new OracleError(i18n.t('errors.oracleSessionExpired'));
      }
      if (response.status === 429) {
        throw new OracleError(i18n.t('errors.oracleDailyLimit'));
      }
      throw new OracleError(i18n.t('errors.oracleUnavailable'));
    }

    const result = await response.json();

    if (!result?.interpretation) {
      throw new OracleError(i18n.t('errors.oracleUnavailable'));
    }

    logger.success('Oracle interpretation received');
    return result.interpretation;
  } catch (error) {
    // Re-throw user-facing oracle errors as-is
    if (error instanceof OracleError) {
      throw error;
    }

    const errorString = String(error);
    logger.error('Oracle API error:', error);

    if (errorString.includes('aborted') || errorString.includes('AbortError')) {
      throw new Error(i18n.t('errors.oracleConnectionLost'));
    }

    if (errorString.includes('Network request failed')) {
      throw new Error(i18n.t('errors.oracleNoInternet'));
    }

    throw new Error(i18n.t('errors.oracleUnavailable'));
  }
}

/**
 * Format changing lines for the Oracle prompt
 * Takes line indices and hexagram data to create readable text
 */
export function formatChangingLinesText(
  changingLines: number[],
  hexagramLines: { [key: number]: { text: string } } | undefined
): string | null {
  if (!changingLines.length || !hexagramLines) {
    return null;
  }

  return changingLines
    .map((lineNum) => {
      const lineData = hexagramLines[lineNum];
      return lineData ? `Line ${lineNum}: ${lineData.text}` : `Line ${lineNum}`;
    })
    .join('\n');
}
