/**
 * Error Boundary - Catches React component errors and displays fallback UI
 * Prevents entire app from crashing when a component throws an error
 */

import React, { Component, ReactNode } from 'react';
import * as Sentry from '@sentry/react-native';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { theme } from '../design/theme';
import { useTheme } from '../contexts/ThemeContext';
import { haptics } from '../design/haptics';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

class ErrorBoundaryClass extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    // Update state so the next render will show the fallback UI
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    if (__DEV__) {
      console.error('🚨 Error Boundary caught an error:', error);
      console.error('Error Info:', errorInfo);
    }
    Sentry.captureException(error, {
      extra: { componentStack: errorInfo.componentStack },
    });
    this.setState({ error, errorInfo });
  }

  handleReset = () => {
    haptics.selection();
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return <ErrorFallback error={this.state.error} onReset={this.handleReset} />;
    }

    return this.props.children;
  }
}

// Error Fallback Component (needs theme context, so separate component)
function ErrorFallback({ error, onReset }: { error: Error | null; onReset: () => void }) {
  const { theme: dynamicTheme } = useTheme();
  const { t } = useTranslation();
  const styles = createStyles(dynamicTheme);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.icon}>☯</Text>
        <Text style={styles.title}>{t('errorBoundary.title')}</Text>
        <Text style={styles.message}>
          {t('errorBoundary.message')}
        </Text>

        {__DEV__ && error && (
          <View style={styles.errorDetails}>
            <Text style={styles.errorTitle}>{t('errorBoundary.errorDetailsLabel')}</Text>
            <Text style={styles.errorText}>{error.toString()}</Text>
            {error.stack && (
              <Text style={styles.errorStack}>{error.stack}</Text>
            )}
          </View>
        )}

        <TouchableOpacity
          style={styles.button}
          onPress={onReset}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={t('accessibility.tryAgain')}
        >
          <Text style={styles.buttonText}>{t('errorBoundary.tryAgain')}</Text>
        </TouchableOpacity>

        <Text style={styles.hint}>
          {t('errorBoundary.persistHint')}
        </Text>
      </View>
    </View>
  );
}

const createStyles = (theme: typeof import('../design/theme').theme) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.relaxed,
  },
  content: {
    alignItems: 'center',
    maxWidth: 400,
  },
  icon: {
    fontSize: 64,
    marginBottom: theme.spacing.default,
    opacity: 0.5,
  },
  title: {
    fontFamily: theme.typography.fontFamily.serif,
    fontSize: theme.typography.fontSize.headlineM,
    color: theme.colors.goldPrimary,
    marginBottom: theme.spacing.compact,
    textAlign: 'center',
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  message: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: theme.typography.fontSize.bodyM * theme.typography.lineHeight.relaxed,
    marginBottom: theme.spacing.spacious,
  },
  errorDetails: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.medium,
    padding: theme.spacing.default,
    marginBottom: theme.spacing.spacious,
    width: '100%',
  },
  errorTitle: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.error,
    marginBottom: theme.spacing.tight,
    textTransform: 'uppercase',
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  errorText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.detailM,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.compact,
  },
  errorStack: {
    fontFamily: 'monospace',
    fontSize: theme.typography.fontSize.detailS,
    color: theme.colors.textSecondary,
  },
  button: {
    backgroundColor: theme.colors.goldPrimary,
    paddingHorizontal: theme.spacing.vast,
    paddingVertical: theme.spacing.default,
    borderRadius: theme.radius.medium,
    marginBottom: theme.spacing.default,
  },
  buttonText: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyM,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.background,
    letterSpacing: theme.typography.letterSpacing.wide,
  },
  hint: {
    fontFamily: theme.typography.fontFamily.sans,
    fontSize: theme.typography.fontSize.bodyS,
    color: theme.colors.textSecondary,
    textAlign: 'center',

  },
});

// Export as functional component wrapper (Error Boundary must be class component)
export function ErrorBoundary({ children, fallback }: ErrorBoundaryProps) {
  return <ErrorBoundaryClass fallback={fallback}>{children}</ErrorBoundaryClass>;
}

