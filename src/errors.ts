export class AppError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function requireName(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) throw new AppError(400, 'name is required');
  return value.trim();
}
