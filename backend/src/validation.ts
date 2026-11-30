import { ValidationError } from "./errors";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function asRecord(body: unknown): Record<string, unknown> {
  return typeof body === "object" && body !== null
    ? (body as Record<string, unknown>)
    : {};
}

export function validateTransaction(body: unknown) {
  const { type, amount_cents, description, date } = asRecord(body);
  const details: Record<string, string> = {};

  if (type !== "income" && type !== "expense") {
    details.type = "must be income or expense";
  }
  if (!Number.isInteger(amount_cents) || (amount_cents as number) <= 0) {
    details.amount_cents = "must be a positive integer (cents)";
  }
  if (typeof description !== "string" || description.trim() === "") {
    details.description = "is required";
  }
  if (typeof date !== "string" || !DATE_PATTERN.test(date)) {
    details.date = "must be in YYYY-MM-DD format";
  }

  if (Object.keys(details).length > 0) {
    throw new ValidationError(details);
  }

  return {
    type: type as "income" | "expense",
    amount_cents: amount_cents as number,
    description: description as string,
    date: date as string,
  };
}

export function validateRegister(body: unknown) {
  const { email, password } = asRecord(body);
  const details: Record<string, string> = {};

  if (typeof email !== "string" || !email.includes("@")) {
    details.email = "must be a valid email";
  }
  if (typeof password !== "string" || password.length < 8) {
    details.password = "must have at least 8 characters";
  }

  if (Object.keys(details).length > 0) {
    throw new ValidationError(details);
  }

  return { email: email as string, password: password as string };
}

export function validateLogin(body: unknown) {
  const { email, password } = asRecord(body);
  const details: Record<string, string> = {};

  if (typeof email !== "string" || email === "") {
    details.email = "is required";
  }
  if (typeof password !== "string" || password === "") {
    details.password = "is required";
  }

  if (Object.keys(details).length > 0) {
    throw new ValidationError(details);
  }

  return { email: email as string, password: password as string };
}
