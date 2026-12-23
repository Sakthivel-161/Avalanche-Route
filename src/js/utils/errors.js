/**
 * Custom error classes and centralized error handling helpers.
 */

export class AppError extends Error {
  constructor(message, code = 'APP_ERROR', cause = null) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.cause = cause;
  }
}

export class ValidationError extends AppError {
  constructor(message, fields = {}) {
    super(message, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
    this.fields = fields;
  }
}

export class StorageError extends AppError {
  constructor(message, cause = null) {
    super(message, 'STORAGE_ERROR', cause);
    this.name = 'StorageError';
  }
}

export function formatUserError(error) {
  if (!error) return 'An unexpected error occurred.';
  if (error instanceof ValidationError) return error.message;
  if (error instanceof StorageError) return 'Unable to save data locally. Check browser storage permissions.';
  if (error instanceof AppError) return error.message;
  return error.message || 'An unexpected error occurred.';
}

export function registerGlobalErrorHandlers(onError) {
  if (typeof window === 'undefined') return;

  window.addEventListener('error', (event) => {
    const err = event.error || new AppError(event.message || 'Runtime error');
    if (typeof onError === 'function') onError(err);
  });

  window.addEventListener('unhandledrejection', (event) => {
    const err = event.reason instanceof Error
      ? event.reason
      : new AppError(String(event.reason || 'Unhandled promise rejection'));
    if (typeof onError === 'function') onError(err);
  });
}
