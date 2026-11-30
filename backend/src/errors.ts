export class EmailAlreadyExistsError extends Error {}

export class InvalidCredentialsError extends Error {}

export class ValidationError extends Error {
  readonly details: Record<string, string>;

  constructor(details: Record<string, string>) {
    super("invalid input");
    this.details = details;
  }
}
