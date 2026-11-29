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

export function getSummaryTotals(): {
  income: number;
  expense: number;
} {
  return db
    .prepare<[], { income: number; expense: number }>(
      `SELECT
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount_cents END), 0) AS income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount_cents END), 0) AS expense
      FROM transactions`,
    )
    .get()!;
}
