import db from "./db";
import type { TransactionRow } from "./types";

export function listTransactions() {
  return db.prepare<[], TransactionRow>("SELECT * FROM transactions").all();
}

export function createTransaction(
  input: Omit<TransactionRow, "id" | "created_at">,
): number {
  const { user_id, type, amount_cents, description, date } = input;

  const result = db
    .prepare(
      "INSERT INTO transactions (user_id, type, amount_cents, description, date) VALUES (?, ?, ?, ?, ?)",
    )
    .run(user_id, type, amount_cents, description, date);

  return Number(result.lastInsertRowid);
}
