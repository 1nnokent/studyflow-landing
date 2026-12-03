export function getErrorMessage(error: unknown): string {
  if (typeof error === 'string') {
    return error;
  }

  return error instanceof Error
    ? error.message
    : 'Не получилось выполнить действие. Попробуйте снова.';
}
