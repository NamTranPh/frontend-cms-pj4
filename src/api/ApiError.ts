export class ApiError extends Error {
  readonly status: number;
  readonly code: string | null;
  readonly backendMessage: string | null;
  readonly fieldErrors: Record<string, string>;
  constructor(
    status: number,
    code: string | null,
    backendMessage: string | null,
    fieldErrors: Record<string, string> = {},
  ) {
    super(backendMessage || code || 'API error');
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.backendMessage = backendMessage;
    this.fieldErrors = fieldErrors;
  }
}
