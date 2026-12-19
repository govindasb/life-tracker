export interface ApiErrorPayload {
  code: string;
  message: string;
  fieldErrors?: Record<string, string>;
  timestamp?: string;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly fieldErrors: Record<string, string>;

  constructor(
    status: number,
    message: string,
    code = 'API_ERROR',
    fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}
