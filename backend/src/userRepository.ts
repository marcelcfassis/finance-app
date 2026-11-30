import db from "./db";
import { EmailAlreadyExistsError } from "./errors";
import type { UserRow } from "./types";

export function createUser(input: {
  email: string;
  password_hash: string;
}): number {
  try {
    const result = db
      .prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)")
      .run(input.email, input.password_hash);

    return Number(result.lastInsertRowid);
  } catch (err) {
    if (
      err instanceof Error &&
      "code" in err &&
      err.code === "SQLITE_CONSTRAINT_UNIQUE"
    ) {
      throw new EmailAlreadyExistsError("email already registered");
    }
    throw err;
  }
}

export function findUserByEmail(email: string): UserRow | undefined {
  return db
    .prepare<
      [string],
      UserRow
    >("SELECT id, email, password_hash FROM users WHERE email = ?")
    .get(email);
}
